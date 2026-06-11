import { DEMO_ENTRY_IMAGE } from '@/constants/images';

import type { OcrParseInput } from '@/services/ocrTypes';

import { getLlmConfig, getLlmEndpoint, getLlmRequestHeaders } from '@/utils/env';

import { ensureLlmImageUrl, resolveUploadImageUrl } from '@/utils/image';

import type { OcrParseResult } from '@/types';

import {

  buildMistakeFromOcr,

  extractJsonFromText,

  toOcrResult,

} from '@/services/real/parseOcrResponse';



const OCR_JSON_SCHEMA = `{

  "title": "题目标题",

  "subject": "学科",

  "knowledgePoints": ["知识点1"],

  "kg_node_id": "math-calculus-extreme",

  "kg_node_name": "知识图谱节点名",

  "error_cause_tags": ["运算失误"],

  "coreHint": "核心考点一句话",

  "solutionSteps": [
    "求导得 $f'(x)=3x^2-3$",
    "令 $f'(x)=0$，解得 $x=\\pm 1$",
    "$$f''(x)=6x$$\\n$x=-1$ 处极大，$x=1$ 处极小"
  ],

  "blankSteps": [

    { "prefix": "前文", "answer": "答案", "suffix": "后文", "isBlank": true }

  ]

}`;



const OCR_PROMPT_BASE = `你是错题 OCR 与学情归纳助手。请分析题目图片，严格只输出一个 JSON 对象，不要 markdown、不要解释文字。



JSON 结构：

${OCR_JSON_SCHEMA}



要求：

1. blankSteps 至少 2 项；prefix / answer / suffix 中的公式用 $...$ 包裹

2. error_cause_tags 仅从：概念模糊、运算失误、逻辑断层、其他 中选 1-2 个

3. solutionSteps 排版规范（便于 App 用 KaTeX 渲染）：
   - 共 3～5 步，每步一个完整环节
   - 中文说明 + 行内公式：如「求导得 $f'(x)=\\frac{a}{x}$」
   - 独立推导式单独一行，用 $$...$$ 块级公式
   - 一步内多行用 \\n 分隔，不要把所有推导挤在一行
   - coreHint、title 中的公式同样用 $...$ 包裹

4. JSON 字符串内反斜杠必须双写（如 \\\\frac、\\\\ln、\\\\pm、\\\\ge）
5. solutionSteps 每步不超过 120 字，避免输出过长被截断`;

const OCR_RETRY_HINT = `上次输出的 JSON 无法解析。请重新输出完整、合法的 JSON 对象：
- 只输出 JSON，无 markdown
- LaTeX 命令前反斜杠双写（\\\\frac、\\\\ln）
- 字符串内不要真实换行，用 \\n
- 保持 solutionSteps 简洁，3～4 步即可`;



const OCR_PROMPT_WITH_ANSWER = `${OCR_PROMPT_BASE}



你将看到两张图：第一张为题目，第二张为学生作答。请对比后精准归纳错因标签。`;



interface ChatCompletionResponse {

  choices?: Array<{

    message?: { content?: string | Array<{ type: string; text?: string }> };

  }>;

  error?: { message?: string; code?: string };

}



function getMessageText(content: ChatCompletionResponse['choices']): string {

  const raw = content?.[0]?.message?.content;

  if (typeof raw === 'string') return raw;

  if (Array.isArray(raw)) {

    return raw

      .filter((p) => p.type === 'text' && p.text)

      .map((p) => p.text)

      .join('\n');

  }

  return '';

}



type VisionPart =

  | { type: 'image_url'; image_url: { url: string } }

  | { type: 'text'; text: string };



async function callVisionChat(content: VisionPart[], model: string): Promise<string> {

  const endpoint = getLlmEndpoint();

  const baseBody = {

    model,

    messages: [{ role: 'user', content }],

    max_tokens: 4096,

    temperature: 0.2,

  };

  const body: Record<string, unknown> = {

    ...baseBody,

    response_format: { type: 'json_object' },

  };



  const res = await fetch(endpoint, {

    method: 'POST',

    headers: getLlmRequestHeaders(),

    body: JSON.stringify(body),

  });



  let data = (await res.json()) as ChatCompletionResponse;



  if (!res.ok && data.error?.message?.includes('response_format')) {

    const retry = await fetch(endpoint, {

      method: 'POST',

      headers: getLlmRequestHeaders(),

      body: JSON.stringify({ ...baseBody, messages: [{ role: 'user', content }] }),

    });

    data = (await retry.json()) as ChatCompletionResponse;

    if (!retry.ok) {

      throw new Error(data.error?.message ?? `大模型 API 错误 (${retry.status})`);

    }

    return getMessageText(data.choices);

  }



  if (!res.ok) {

    throw new Error(data.error?.message ?? `大模型 API 错误 (${res.status})`);

  }



  return getMessageText(data.choices);

}



/** 调用火山方舟 chat/completions（经 Vite 代理，避免 CORS） */

export async function realOcrParse(input: OcrParseInput = {}): Promise<OcrParseResult> {

  const { apiKey, model } = getLlmConfig();

  if (!apiKey.trim()) {

    throw new Error('未配置 VITE_LLM_API_KEY，请在 .env.local 中填写后重启 dev 服务');

  }



  const id = `mistake-${Date.now()}`;

  const questionRaw =

    input.questionImageUrl ??

    (await resolveUploadImageUrl(input.questionFile)) ??

    DEMO_ENTRY_IMAGE;



  const answerRaw =

    input.answerImageUrl ?? (await resolveUploadImageUrl(input.answerFile));



  const questionUrl = await ensureLlmImageUrl(questionRaw);

  const answerUrl = answerRaw ? await ensureLlmImageUrl(answerRaw) : undefined;



  const content: VisionPart[] = [{ type: 'image_url', image_url: { url: questionUrl } }];

  if (answerUrl) {

    content.push({ type: 'image_url', image_url: { url: answerUrl } });

  }

  content.push({

    type: 'text',

    text: answerUrl ? OCR_PROMPT_WITH_ANSWER : OCR_PROMPT_BASE,

  });



  const text = await callVisionChat(content, model);

  let parsed = extractJsonFromText(text);



  if (!parsed) {

    if (import.meta.env.DEV) {

      console.warn('[realLlm] 首次解析失败，尝试重试。原文前 1200 字：\n', text.slice(0, 1200));

    }

    const retryContent: VisionPart[] = [

      ...content.filter((p) => p.type === 'image_url'),

      { type: 'text', text: `${OCR_PROMPT_BASE}\n\n${OCR_RETRY_HINT}` },

    ];

    const retryText = await callVisionChat(retryContent, model);

    parsed = extractJsonFromText(retryText);

    if (!parsed && import.meta.env.DEV) {

      console.warn('[realLlm] 重试仍失败，原文前 1200 字：\n', retryText.slice(0, 1200));

    }

  }



  if (!parsed) {

    throw new Error('模型返回无法解析为 JSON，请重试或更换题目图片');

  }



  const mistake = buildMistakeFromOcr(parsed, id, questionRaw);

  if (answerRaw) {

    mistake.userAnswerImageUrl = answerRaw;

  }

  return toOcrResult(mistake);

}



export async function realGetPushQuestions(

  coldStart: string,

  tier: 'free' | 'paid'

) {

  const mock = await import('@/services/mock/mockLlmService');

  return mock.mockGetPushQuestions(coldStart, tier);

}


