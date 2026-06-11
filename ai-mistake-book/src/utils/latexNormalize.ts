/** 规整 API 返回的 LaTeX 文本，便于 KaTeX 渲染 */

const ENV_NAMES =
  'cases|array|align|aligned|equation|matrix|pmatrix|bmatrix|vmatrix|gather|split';

const BARE_ENV_RE = new RegExp(
  `\\\\begin\\{(${ENV_NAMES})\\}([\\s\\S]*?)\\\\end\\{\\1\\}`,
  'g'
);

const CN_OR_PUNCT_RE = /([\u4e00-\u9fff]+|[，。；：、！？（）「」【】]+)/g;

const DELIMITED_MATH_RE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g;

function looksLikeMath(chunk: string): boolean {
  const t = chunk.trim();
  if (!t) return false;
  if (/\\[a-zA-Z]+/.test(t)) return true;
  if (/[\^_]\{|[\^_][0-9a-zA-Z]/.test(t)) return true;
  if (/f'?\([a-zA-Z0-9]/.test(t) && /[=+\-*/^_{}\\]/.test(t)) return true;
  if (/^[0-9a-zA-Z\s'"()+\\+\-=/*^_{}.,<>|]+$/.test(t) && /[=^_{}\\]/.test(t)) return true;
  return false;
}

function wrapUndelimitedMath(text: string): string {
  if (!text.trim()) return text;

  if (!/[\u4e00-\u9fff]/.test(text) && looksLikeMath(text)) {
    return `$$${text.trim()}$$`;
  }

  const parts: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  CN_OR_PUNCT_RE.lastIndex = 0;
  while ((match = CN_OR_PUNCT_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const segment = text.slice(lastIndex, match.index);
      parts.push(wrapMathSegment(segment));
    }
    parts.push(match[0]);
    lastIndex = CN_OR_PUNCT_RE.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(wrapMathSegment(text.slice(lastIndex)));
  }

  return parts.join('');
}

function wrapMathSegment(segment: string): string {
  const trimmed = segment.trim();
  if (!trimmed) return segment;
  if (!looksLikeMath(trimmed)) return segment;
  const lead = segment.match(/^\s*/)?.[0] ?? '';
  const trail = segment.match(/\s*$/)?.[0] ?? '';
  return `${lead}$${trimmed}$${trail}`;
}

/** 为未包裹 $ 的裸公式自动加行内/块级定界符 */
export function wrapInlineMathDelimiters(text: string): string {
  if (!text) return '';
  if (!/\\[a-zA-Z]+|[\^_]\{|f'?\(|\\frac|\\ln|\\infty|\\ge|\\le|\\times/.test(text)) {
    return text;
  }

  return text
    .split(DELIMITED_MATH_RE)
    .map((part, index) => (index % 2 === 1 ? part : wrapUndelimitedMath(part)))
    .join('');
}

/** 将裸 \\begin...\\end 包裹为显示公式（未被 \\( \\[ $ 包裹时） */
export function wrapBareLatexEnvironments(text: string): string {
  return text.replace(BARE_ENV_RE, (match, _env, _body, offset) => {
    const before = text.slice(0, offset);
    const afterOpen = text.slice(offset + match.length);
    if (/(\\\[|\$\$)\s*$/.test(before) && /^\s*(\\\]|\$\$)/.test(afterOpen)) {
      return match;
    }
    return `\\[${match}\\]`;
  });
}

/** 统一常见写法：全角括号、多余转义，并自动包裹裸公式 */
export function normalizeMathText(text: string): string {
  if (!text) return '';
  let t = text
    .replace(/\r\n/g, '\n')
    .replace(/（/g, '(')
    .replace(/）/g, ')');

  t = t.replace(/\\\s+\[/g, '\\[').replace(/\\\s+\(/g, '\\(');

  t = wrapBareLatexEnvironments(t);
  t = wrapInlineMathDelimiters(t);
  return t;
}

export function normalizeSolutionSteps(steps: string[]): string[] {
  return steps
    .map((step) => normalizeMathText(step.trim()))
    .filter(Boolean);
}

export function countEnvMarkers(text: string): { begin: number; end: number } {
  const begin = (text.match(/\\begin\{/g) || []).length;
  const end = (text.match(/\\end\{/g) || []).length;
  return { begin, end };
}

export function hasUnclosedEnvironment(text: string): boolean {
  const { begin, end } = countEnvMarkers(text);
  return begin > end;
}

export function isEnvironmentBalanced(text: string): boolean {
  const { begin, end } = countEnvMarkers(text);
  if (begin === 0) return true;
  return begin === end;
}
