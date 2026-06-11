import type { BlankStep } from '@/types';
import {
  isEnvironmentBalanced,
  normalizeMathText,
} from '@/utils/latexNormalize';

export const BLANK_MARKER_PREFIX = '⟦BLANK:';
export const BLANK_MARKER_SUFFIX = '⟧';
const BLANK_MARKER_RE = /⟦BLANK:(\d+)⟧/g;

export function blankMarker(index: number): string {
  return `${BLANK_MARKER_PREFIX}${index}${BLANK_MARKER_SUFFIX}`;
}

export function composeBlankExercise(steps: BlankStep[]): string {
  return steps
    .map((s) => {
      const mid = s.isBlank ? blankMarker(s.index) : s.answer;
      return `${s.prefix ?? ''}${mid}${s.suffix ?? ''}`;
    })
    .join('');
}

export type ExercisePart =
  | { type: 'text'; content: string }
  | { type: 'math'; content: string; display: boolean }
  | { type: 'blank'; index: number };

function flushMathBuffer(buffer: string, parts: ExercisePart[]) {
  const trimmed = buffer.trim();
  if (!trimmed) return;

  const markers = [...trimmed.matchAll(BLANK_MARKER_RE)];
  if (markers.length === 0) {
    parts.push({ type: 'math', content: trimmed, display: true });
    return;
  }

  // 公式块内含填空：先渲染带下划线占位的完整公式，再列出输入框
  const displayLatex = trimmed.replace(
    BLANK_MARKER_RE,
    '\\underline{\\phantom{\\square}}'
  );
  parts.push({ type: 'math', content: displayLatex, display: true });
  for (const m of markers) {
    parts.push({ type: 'blank', index: parseInt(m[1], 10) });
  }
}

function flushTextBuffer(buffer: string, parts: ExercisePart[]) {
  const trimmed = buffer.trim();
  if (!trimmed) return;
  parts.push({ type: 'text', content: trimmed });
}

/**
 * 跨填空位合并被拆断的 \\begin...\\end，再拆分渲染
 */
export function splitExerciseParts(composed: string): ExercisePart[] {
  const normalized = normalizeMathText(composed);
  const tokens = normalized.split(BLANK_MARKER_RE);
  const parts: ExercisePart[] = [];
  let buffer = '';

  for (let i = 0; i < tokens.length; i++) {
    if (i % 2 === 1) {
      const blankIndex = parseInt(tokens[i], 10);
      if (buffer.includes('\\begin{') && !isEnvironmentBalanced(buffer)) {
        buffer += blankMarker(blankIndex);
      } else {
        if (buffer.includes('\\begin{') && isEnvironmentBalanced(buffer)) {
          flushMathBuffer(buffer, parts);
        } else if (buffer.trim()) {
          flushTextBuffer(buffer, parts);
        }
        buffer = '';
        parts.push({ type: 'blank', index: blankIndex });
      }
      continue;
    }

    buffer += tokens[i] ?? '';

    if (buffer.includes('\\begin{') && isEnvironmentBalanced(buffer)) {
      flushMathBuffer(buffer, parts);
      buffer = '';
    } else if (!buffer.includes('\\begin{') && buffer.trim()) {
      flushTextBuffer(buffer, parts);
      buffer = '';
    }
  }

  if (buffer.trim()) {
    if (buffer.includes('\\begin{') && isEnvironmentBalanced(buffer)) {
      flushMathBuffer(buffer, parts);
    } else {
      flushTextBuffer(buffer, parts);
    }
  }

  return parts;
}
