import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import clsx from 'clsx';
import { normalizeMathText } from '@/utils/latexNormalize';

export type MathSegment = { type: 'text' | 'math'; content: string; display?: boolean };

/** 解析混排文本中的 LaTeX：\(...\)、\[...\]、$...$、$$...$$，以及裸 \\begin...\\end */
export function parseMathSegments(text: string): MathSegment[] {
  const normalized = normalizeMathText(text);
  const pattern =
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$([^$\n]+?)\$/g;
  const segments: MathSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(normalized)) !== null) {
    if (match.index > lastIndex) {
      pushTextOrBareLatex(segments, normalized.slice(lastIndex, match.index));
    }
    const display = match[1] !== undefined || match[2] !== undefined;
    const latex = (match[1] ?? match[2] ?? match[3] ?? match[4] ?? '').trim();
    if (latex) {
      segments.push({ type: 'math', content: latex, display });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < normalized.length) {
    pushTextOrBareLatex(segments, normalized.slice(lastIndex));
  }
  if (segments.length === 0) {
    segments.push({ type: 'text', content: normalized });
  }
  return segments;
}

function pushTextOrBareLatex(segments: MathSegment[], chunk: string) {
  if (!chunk) return;
  // normalizeMathText 已包裹裸环境；若仍有 \begin 未匹配，整段按公式渲染
  if (/\\begin\{/.test(chunk) && /\\end\{/.test(chunk)) {
    segments.push({ type: 'math', content: chunk.trim(), display: true });
    return;
  }
  segments.push({ type: 'text', content: chunk });
}

function needsDisplayMode(latex: string): boolean {
  return /\\begin\{(cases|array|align|aligned|equation|matrix|pmatrix|bmatrix)/.test(
    latex
  );
}

function MathBlock({ latex, display }: { latex: string; display?: boolean }) {
  const displayMode = !!display || needsDisplayMode(latex);
  const html = useMemo(() => {
    const body = latex.replace(/^\\\[|\\\]$/g, '').trim();
    try {
      return katex.renderToString(body, {
        displayMode,
        throwOnError: false,
        strict: 'ignore',
        trust: true,
      });
    } catch {
      return null;
    }
  }, [latex, displayMode]);

  if (!html) {
    return (
      <code className="text-xs text-red-600 bg-red-50 px-1 rounded break-all">{latex}</code>
    );
  }

  if (displayMode) {
    return (
      <div
        className="my-2 overflow-x-auto text-center katex-display-wrapper"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      className="inline-block align-middle mx-0.5 max-w-full overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

interface MathContentProps {
  text: string;
  className?: string;
  block?: boolean;
}

export function MathContent({ text, className, block }: MathContentProps) {
  const segments = useMemo(() => parseMathSegments(text), [text]);

  const Wrapper = block ? 'div' : 'span';

  return (
    <Wrapper className={clsx(block && 'leading-relaxed', className)}>
      {segments.map((seg, i) =>
        seg.type === 'text' ? (
          <span key={i} className="whitespace-pre-wrap">
            {seg.content}
          </span>
        ) : (
          <MathBlock key={i} latex={seg.content} display={seg.display || block} />
        )
      )}
    </Wrapper>
  );
}
