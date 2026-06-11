import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Eye, RotateCcw, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { ErrorTagCorrection } from '@/components/ErrorTagCorrection';
import { MathContent } from '@/components/MathContent';
import { useAppStore } from '@/store/useAppStore';
import type { ErrorCauseTag, MistakeItem } from '@/types';

function ReviewToast({ message }: { message: string }) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/20 px-5 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
    >
      <div className="app-card flex items-center gap-3 px-6 py-5 shadow-float animate-fade-up">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-macaron-mint/70 ring-1 ring-white/80">
          <Check className="h-5 w-5 text-macaron-deep-mint" strokeWidth={2.5} />
        </div>
        <p className="text-base font-extrabold text-ink">{message}</p>
      </div>
    </div>
  );
}

function CorrectionFab({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="错因有误"
      className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-2xl border border-macaron-peach/60 bg-white/90 px-2.5 py-1.5 text-[10px] font-bold text-macaron-deep-peach shadow-soft transition active:scale-95 hover:bg-macaron-peach/40"
    >
      <RotateCcw className="h-3 w-3 shrink-0" strokeWidth={2.5} />
      错因有误
    </button>
  );
}

function FlashcardShell({ compact, children }: { compact?: boolean; children: ReactNode }) {
  return (
    <div
      className={clsx(
        'relative w-full overflow-hidden rounded-[20px] bg-white/90 shadow-card ring-1 ring-white/90 backdrop-blur-md',
        compact
          ? 'h-[min(44vh,calc(100dvh-22rem))] min-h-[280px]'
          : 'h-[min(58vh,calc(100dvh-14rem))] min-h-[320px]'
      )}
    >
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  );
}

function FlashcardFront({ mistake }: { mistake: MistakeItem }) {
  return (
    <>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <img
          src={mistake.imageUrl}
          alt="错题题干"
          className="max-h-40 w-full rounded-2xl bg-macaron-sky/30 object-contain ring-1 ring-white/80"
        />
        <div>
          <p className="mb-1 text-xs font-extrabold text-macaron-deep-sky">核心考点提示</p>
          <div className="text-sm font-semibold leading-relaxed text-ink">
            <MathContent text={mistake.coreHint} />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {mistake.error_cause_tags.map((t) => (
            <span
              key={t}
              className="tag-pill bg-macaron-pink/70 text-macaron-deep-pink ring-1 ring-white/60"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      <p className="shrink-0 border-t border-macaron-sky/30 px-4 pb-12 pt-2 text-[10px] font-medium text-ink-muted">
        正面不展示具体解析步骤
      </p>
    </>
  );
}

function FlashcardBack({ mistake }: { mistake: MistakeItem }) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="mb-3 text-xs font-extrabold text-macaron-deep-mint">关键步骤（高亮）</p>
        <ul className="space-y-2 text-sm text-ink-secondary">
          {mistake.highlightedSteps.map((step, i) => (
            <li
              key={i}
              className="rounded-r-2xl border-l-4 border-macaron-lemon bg-macaron-lemon/45 py-2 pl-3"
            >
              <MathContent text={step} />
            </li>
          ))}
        </ul>
      </div>
      <p className="shrink-0 border-t border-macaron-sky/30 px-4 pb-12 pt-2 text-[10px] font-medium text-ink-muted">
        停留时长已计入复练活跃指标
      </p>
    </>
  );
}

function FlashcardCompleteCard() {
  return (
    <div className="app-empty-state bg-gradient-to-br from-macaron-mint/70 via-white to-macaron-sky/50">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/80 shadow-macaron-mint ring-2 ring-white">
        <Sparkles className="h-7 w-7 text-macaron-deep-mint" strokeWidth={2} />
      </div>
      <p className="text-lg font-extrabold text-ink">今日闪卡复习完成</p>
      <p className="mx-auto mt-2 max-w-[240px] text-xs font-semibold leading-relaxed text-ink-muted">
        录入新错题后会自动加入复习队列
      </p>
    </div>
  );
}

interface Props {
  focusId?: string | null;
  compact?: boolean;
  showHeading?: boolean;
  /** 独立复习页：完成后返回上一级 */
  exitOnComplete?: boolean;
  onExit?: () => void;
}

export function FlashcardReview({
  focusId = null,
  compact = false,
  showHeading = true,
  exitOnComplete = false,
  onExit,
}: Props) {
  const mistakes = useAppStore((s) => s.mistakes);
  const queue = useAppStore((s) => s.flashcardQueue);
  const markMastered = useAppStore((s) => s.markFlashcardMastered);
  const correctTag = useAppStore((s) => s.correctErrorTag);

  const [flipped, setFlipped] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [viewStart] = useState(Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const cards = useMemo(() => {
    const ids = focusId ? [focusId, ...queue.filter((x) => x !== focusId)] : queue;
    return ids
      .map((id) => mistakes.find((m) => m.id === id))
      .filter((m): m is MistakeItem => !!m && m.distillation_status === 'completed');
  }, [focusId, queue, mistakes]);

  const [index, setIndex] = useState(0);
  const current = cards[index];

  useEffect(() => {
    setFlipped(false);
  }, [index, current?.id]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message: string, duration: number, onDone?: () => void) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      onDone?.();
    }, duration);
  };

  if (!current) {
    return (
      <>
        <FlashcardCompleteCard />
        {toast && <ReviewToast message={toast} />}
      </>
    );
  }

  const handleMastered = () => {
    if (isExiting) return;

    console.info('[flashcard] dwell ms', Date.now() - viewStart);
    const masteredId = current.id;
    const isFocusedCard = !!focusId && masteredId === focusId;
    const isLastCard = cards.length <= 1;
    const shouldExit = exitOnComplete && (isFocusedCard || isLastCard);

    markMastered(masteredId);
    setFlipped(false);

    if (shouldExit) {
      setIsExiting(true);
      showToast('复习完成', 1200, () => onExit?.());
      return;
    }

    if (isLastCard) {
      showToast('复习完成', 1200);
      return;
    }

    setIndex(0);
    showToast('已掌握！', 900);
  };

  const badgeClass = 'bg-macaron-sky/70 text-macaron-deep-sky ring-1 ring-white/70';

  return (
    <div className="flex flex-col gap-3">
      {showHeading && (
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-ink">闪卡复习</h3>
          <span className={clsx('rounded-full px-2.5 py-1 text-xs font-extrabold', badgeClass)}>
            {index + 1} / {cards.length}
          </span>
        </div>
      )}
      {!showHeading && (
        <div className="flex justify-end">
          <span className={clsx('rounded-full px-2.5 py-1 text-xs font-extrabold', badgeClass)}>
            {index + 1} / {cards.length}
          </span>
        </div>
      )}

      <FlashcardShell compact={compact}>
        <div
          className={clsx(
            'flex min-h-0 flex-1 flex-col transition-opacity duration-300',
            flipped ? 'hidden' : 'flex'
          )}
        >
          <FlashcardFront mistake={current} />
        </div>
        <div
          className={clsx(
            'flex min-h-0 flex-1 flex-col transition-opacity duration-300',
            flipped ? 'flex' : 'hidden'
          )}
        >
          <FlashcardBack mistake={current} />
        </div>
        <CorrectionFab onClick={() => setShowCorrection(true)} />
      </FlashcardShell>

      <div className="flex gap-2">
        <button
          type="button"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-[18px] bg-macaron-mint/70 py-3 text-sm font-extrabold text-macaron-deep-mint shadow-macaron-mint ring-1 ring-white/80 transition active:scale-[0.98] cute-interactive disabled:opacity-60"
          data-base-bg="rgba(212, 245, 233, 0.7)"
          data-hover-bg="#C8F0E0"
          disabled={isExiting}
          onClick={handleMastered}
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
          已掌握
        </button>
        <button
          type="button"
          className="btn-primary flex-1 py-3 text-sm"
          onClick={() => setFlipped(!flipped)}
        >
          <Eye className="h-4 w-4" strokeWidth={2.5} />
          {flipped ? '看题干' : '查看解析'}
        </button>
      </div>

      {showCorrection && (
        <ErrorTagCorrection
          currentTags={current.error_cause_tags}
          onConfirm={(tag: ErrorCauseTag) => {
            correctTag(current.id, tag);
            setShowCorrection(false);
          }}
          onCancel={() => setShowCorrection(false)}
        />
      )}

      {toast && <ReviewToast message={toast} />}
    </div>
  );
}
