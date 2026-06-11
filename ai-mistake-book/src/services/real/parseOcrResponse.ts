import type { MistakeItem } from '@/types';
import type { OcrParseResult } from '@/types';
import { isPeakHour } from '@/utils/time';
import { normalizeMathText, normalizeSolutionSteps } from '@/utils/latexNormalize';

export interface ParsedOcrJson {
  title: string;
  subject: string;
  knowledgePoints: string[];
  kg_node_id: string;
  kg_node_name: string;
  error_cause_tags: string[];
  coreHint: string;
  solutionSteps: string[];
  blankSteps: Array<{
    prefix: string;
    answer: string;
    suffix: string;
    isBlank: boolean;
  }>;
}

const VALID_TAGS = ['概念模糊', '运算失误', '逻辑断层', '其他'] as const;

const VALID_JSON_ESCAPES = new Set(['"', '\\', '/', 'b', 'f', 'n', 'r', 't', 'u']);

function extractJsonSlice(text: string): string | null {
  const trimmed = text.trim().replace(/^\uFEFF/, '');
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : trimmed).trim();
  const start = candidate.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < candidate.length; i++) {
    const ch = candidate[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inString && ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') depth++;
    if (ch === '}') {
      depth--;
      if (depth === 0) return candidate.slice(start, i + 1);
    }
  }

  return candidate.slice(start);
}

/** 修复 LaTeX 非法转义、字符串内裸换行等 */
function sanitizeJsonForParse(json: string): string {
  let out = '';
  let inString = false;

  for (let i = 0; i < json.length; i++) {
    const ch = json[i];

    if (ch === '"') {
      let backslashes = 0;
      for (let j = i - 1; j >= 0 && json[j] === '\\'; j--) backslashes++;
      if (backslashes % 2 === 0) inString = !inString;
      out += ch;
      continue;
    }

    if (inString) {
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      if (ch === '\\') {
        const next = json[i + 1];
        if (!next) {
          out += '\\\\';
          continue;
        }
        if (next === 'u') {
          out += ch;
          continue;
        }
        if (!VALID_JSON_ESCAPES.has(next)) {
          out += '\\\\';
          continue;
        }
      }
    }

    out += ch;
  }

  return out
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");
}

function repairTruncatedJson(json: string): string {
  let s = json.trim();
  let inString = false;
  let escaped = false;
  let braces = 0;
  let brackets = 0;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inString && ch === '\\') {
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === '{') braces++;
    if (ch === '}') braces--;
    if (ch === '[') brackets++;
    if (ch === ']') brackets--;
  }

  if (inString) s += '"';
  while (brackets > 0) {
    s += ']';
    brackets--;
  }
  while (braces > 0) {
    s += '}';
    braces--;
  }
  return s;
}

function tryParseObject(raw: string): Record<string, unknown> | null {
  try {
    const value = JSON.parse(raw) as unknown;
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch (err) {
    if (import.meta.env.DEV) {
      console.debug('[parseOcr] JSON.parse failed:', (err as Error).message);
    }
    return null;
  }
}

function decodeJsonString(raw: string): string | null {
  try {
    return JSON.parse(`"${raw}"`) as string;
  } catch {
    return null;
  }
}

function extractStringField(text: string, key: string): string | null {
  const re = new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`);
  const match = text.match(re);
  if (!match) return null;
  return decodeJsonString(match[1]);
}

function extractStringArrayField(text: string, key: string): string[] {
  const block = text.match(new RegExp(`"${key}"\\s*:\\s*\\[([\\s\\S]*?)\\]`))?.[1];
  if (!block) return [];
  const items: string[] = [];
  const itemRe = /"((?:\\.|[^"\\])*)"/g;
  let match: RegExpExecArray | null;
  while ((match = itemRe.exec(block))) {
    const decoded = decodeJsonString(match[1]);
    if (decoded) items.push(decoded);
  }
  return items;
}

function extractBlankSteps(text: string): ParsedOcrJson['blankSteps'] {
  const block = text.match(/"blankSteps"\s*:\s*\[([\s\S]*?)\]/)?.[1];
  if (!block) return [];
  const steps: ParsedOcrJson['blankSteps'] = [];
  const objRe = /\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = objRe.exec(block))) {
    const chunk = match[1];
    const read = (field: string) => {
      const m = chunk.match(new RegExp(`"${field}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)"`));
      return m ? decodeJsonString(m[1]) ?? '' : '';
    };
    const isBlankRaw = chunk.match(/"isBlank"\s*:\s*(true|false)/)?.[1];
    steps.push({
      prefix: read('prefix'),
      answer: read('answer'),
      suffix: read('suffix'),
      isBlank: isBlankRaw !== 'false',
    });
  }
  return steps;
}

/** 正则兜底：JSON.parse 全失败时尽量抽出字段 */
function fallbackExtract(text: string): ParsedOcrJson | null {
  const title = extractStringField(text, 'title');
  if (!title) return null;

  return normalizeParsedOcrJson({
    title,
    subject: extractStringField(text, 'subject') ?? '数学',
    knowledgePoints: extractStringArrayField(text, 'knowledgePoints'),
    kg_node_id: extractStringField(text, 'kg_node_id') ?? 'unknown-node',
    kg_node_name: extractStringField(text, 'kg_node_name') ?? '待映射知识点',
    error_cause_tags: extractStringArrayField(text, 'error_cause_tags'),
    coreHint: extractStringField(text, 'coreHint') ?? '请结合题干复习核心考点',
    solutionSteps: extractStringArrayField(text, 'solutionSteps'),
    blankSteps: extractBlankSteps(text),
  });
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string');
}

function normalizeBlankSteps(value: unknown): ParsedOcrJson['blankSteps'] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is Record<string, unknown> => !!v && typeof v === 'object')
    .map((s) => ({
      prefix: normalizeMathText(asString(s.prefix)),
      answer: normalizeMathText(asString(s.answer)),
      suffix: normalizeMathText(asString(s.suffix)),
      isBlank: s.isBlank !== false,
    }));
}

function normalizeParsedOcrJson(raw: Record<string, unknown>): ParsedOcrJson {
  return {
    title: normalizeMathText(asString(raw.title, '未命名错题')),
    subject: asString(raw.subject, '数学'),
    knowledgePoints: asStringArray(raw.knowledgePoints),
    kg_node_id: asString(raw.kg_node_id, 'unknown-node'),
    kg_node_name: asString(raw.kg_node_name, '待映射知识点'),
    error_cause_tags: asStringArray(raw.error_cause_tags),
    coreHint: normalizeMathText(asString(raw.coreHint, '请结合题干复习核心考点')),
    solutionSteps: normalizeSolutionSteps(asStringArray(raw.solutionSteps)),
    blankSteps: normalizeBlankSteps(raw.blankSteps),
  };
}

export function extractJsonFromText(text: string): ParsedOcrJson | null {
  if (!text.trim()) return null;

  const slice = extractJsonSlice(text);
  if (!slice) return fallbackExtract(text);

  const sanitized = sanitizeJsonForParse(slice);
  const candidates = [
    slice,
    sanitized,
    repairTruncatedJson(sanitized),
    repairTruncatedJson(sanitizeJsonForParse(slice.replace(/\r\n/g, '\n'))),
  ];

  for (const candidate of candidates) {
    const obj = tryParseObject(candidate);
    if (obj) return normalizeParsedOcrJson(obj);
  }

  return fallbackExtract(slice);
}

export function buildMistakeFromOcr(
  parsed: ParsedOcrJson,
  id: string,
  imageUrl: string
): MistakeItem {
  const tags = (parsed.error_cause_tags ?? []).filter((t): t is MistakeItem['error_cause_tags'][number] =>
    (VALID_TAGS as readonly string[]).includes(t)
  );
  const errorTags = tags.length > 0 ? tags : (['运算失误'] as MistakeItem['error_cause_tags']);

  const peak = isPeakHour();
  return {
    id,
    title: parsed.title || '未命名错题',
    subject: parsed.subject || '数学',
    imageUrl,
    createdAt: Date.now(),
    distillation_status: peak ? 'pending' : 'completed',
    error_cause_tags: errorTags,
    tag_source: 'llm',
    tag_confidence: 0.88,
    kg_node_id: parsed.kg_node_id || 'unknown-node',
    kg_node_name: parsed.kg_node_name || '待映射知识点',
    mastery_level: 0.4,
    knowledgePoints: parsed.knowledgePoints?.length ? parsed.knowledgePoints : ['待归纳'],
    coreHint: parsed.coreHint || '请结合题干复习核心考点',
    solutionSteps: parsed.solutionSteps?.length ? parsed.solutionSteps : ['步骤待补充'],
    highlightedSteps: (parsed.solutionSteps ?? []).slice(0, 2),
    blankExercise: {
      mistakeId: id,
      error_cause_tags: errorTags,
      steps: (parsed.blankSteps ?? []).map((s, index) => ({
        index,
        prefix: s.prefix ?? '',
        answer: s.answer ?? '',
        suffix: s.suffix ?? '',
        isBlank: s.isBlank !== false,
      })),
    },
  };
}

export function toOcrResult(mistake: MistakeItem): OcrParseResult {
  const peak = isPeakHour();
  if (peak && mistake.distillation_status === 'pending') {
    return {
      mistake,
      isPeakDegraded: true,
      message: '高峰时段已缓存，深度解析将低峰异步完成',
    };
  }
  return { mistake, isPeakDegraded: false };
}
