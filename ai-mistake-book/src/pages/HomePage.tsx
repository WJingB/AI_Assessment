import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sparkles } from 'lucide-react';
import { FlashcardReview } from '@/components/FlashcardReview';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import { getRuntimeMode } from '@/services/llmService';
import { isPeakHour } from '@/utils/time';
import { getDisplayConfig, isFeatureEnabled } from '@/utils/platformConfig';

export function HomePage() {
  const init = useAppStore((s) => s.init);
  const csm = useAppStore((s) => s.csm);
  const mistakes = useAppStore((s) => s.mistakes);
  const flashcardQueue = useAppStore((s) => s.flashcardQueue);
  const triggerEvening = useAppStore((s) => s.triggerEveningReviewDemo);

  const mistakesTileRef = useRef<HTMLAnchorElement>(null);
  const flashcardTileRef = useRef<HTMLButtonElement>(null);
  const eveningBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    void init();
  }, [init]);

  const display = getDisplayConfig();
  const showFlashcard = isFeatureEnabled('flashcard');
  const showEveningDemo = display.demoEveningButton && isFeatureEnabled('eveningReview');

  const scrollToFlashcard = () => {
    document.getElementById('flashcard-review')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <PageShell
      hoverTargets={[
        { ref: mistakesTileRef, hoverBg: '#FFE8D6', baseBg: 'rgba(255, 232, 214, 0.75)' },
        { ref: flashcardTileRef, hoverBg: '#D4EEFF', baseBg: 'rgba(212, 238, 255, 0.75)' },
        { ref: eveningBtnRef, hoverBg: '#FFF3C4', baseBg: 'rgba(255, 255, 255, 0.9)' },
      ]}
    >
      <section className="app-enter app-card p-5">
        <span className="app-section-tag bg-macaron-peach/70 text-macaron-deep-peach">
          <Sparkles className="h-3 w-3" strokeWidth={2.5} />
          能力状态机
        </span>
        <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink">CSM 概览</h2>
        <p className="mt-1 text-xs font-medium text-ink-muted">一眼看清你的学习进度</p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            ref={mistakesTileRef}
            to="/mistakes"
            data-base-bg="#FFE8D6"
            className="app-stat-tile bg-macaron-peach/75 text-left"
            style={{ backgroundColor: 'rgba(255, 232, 214, 0.75)' }}
          >
            <p className="text-3xl font-extrabold tabular-nums tracking-tight text-macaron-deep-peach">
              {mistakes.length}
            </p>
            <p className="mt-1 text-xs font-bold text-ink-secondary">累计错题</p>
          </Link>
          <button
            ref={flashcardTileRef}
            type="button"
            onClick={scrollToFlashcard}
            data-base-bg="#D4EEFF"
            className="app-stat-tile w-full bg-macaron-sky/75 text-left"
            style={{ backgroundColor: 'rgba(212, 238, 255, 0.75)' }}
          >
            <p className="text-3xl font-extrabold tabular-nums tracking-tight text-macaron-deep-sky">
              {flashcardQueue.length}
            </p>
            <p className="mt-1 text-xs font-bold text-ink-secondary">待复习闪卡</p>
          </button>
        </div>

        <div
          className="app-enter app-info-panel mt-3"
          style={{ backgroundColor: 'rgba(255, 243, 196, 0.55)' }}
        >
          <p className="text-sm font-extrabold capitalize text-ink">{csm.cold_start_status}</p>
          <p className="mt-0.5 text-xs font-semibold text-ink-muted">
            冷启动状态 · {getRuntimeMode()} 模式
          </p>
        </div>

        {display.peakHourHint && isPeakHour() && (
          <div className="app-enter alert-banner alert-banner-info mt-4 flex items-start gap-2.5">
            <span className="mt-0.5 text-base leading-none" aria-hidden>
              ⏰
            </span>
            <p>当前为高峰时段 (21:00–22:30)，新录入将走轻量缓存 + 异步解析</p>
          </div>
        )}
      </section>

      {showFlashcard && (
        <section id="flashcard-review" className="app-enter scroll-mt-6">
          <div className="mb-4">
            <span className="app-section-tag bg-macaron-sky/70 text-macaron-deep-sky">复习</span>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-ink">闪卡速记</h2>
            <p className="mt-1 text-xs font-medium text-ink-muted">翻转卡片，轻松记住考点</p>
          </div>
          <FlashcardReview compact />
        </section>
      )}

      {showEveningDemo && (
        <button
          ref={eveningBtnRef}
          type="button"
          onClick={triggerEvening}
          data-base-bg="#FFFFFF"
          className="app-enter app-btn-soft w-full text-xs"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)' }}
        >
          <Moon className="h-4 w-4 text-macaron-deep-lavender" strokeWidth={2} />
          演示：触发 22:30 晚间复盘
        </button>
      )}
    </PageShell>
  );
}
