import { ChevronRight, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { DailyReportPayload, UserTier } from '@/types';

interface MessageProps {
  payload: DailyReportPayload;
  userTier: UserTier;
  onClick: () => void;
}

export function DailyReportMessage({ payload, userTier, onClick }: MessageProps) {
  return (
    <button type="button" onClick={onClick} className="group flex w-full gap-2.5 text-left">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-macaron-peach/60 ring-1 ring-white/80">
        <Sparkles className="h-4 w-4 text-macaron-deep-peach" strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1 rounded-[18px] rounded-tl-md bg-white/85 px-3.5 py-3 shadow-soft ring-1 ring-white/90 transition group-hover:bg-macaron-sky/25 group-active:scale-[0.99]">
        <p className="mb-1 text-xs font-bold text-macaron-deep-peach">
          每日学情反馈 · {userTier === 'paid' ? '完整版' : '精简版'}
        </p>
        <p className="line-clamp-2 text-sm font-medium leading-relaxed text-ink-secondary">
          {payload.rendered_text}
        </p>
        <p className="mt-2 flex items-center gap-0.5 text-xs font-semibold text-macaron-deep-sky">
          点击查看详情
          <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
        </p>
      </div>
    </button>
  );
}

interface DetailProps {
  payload: DailyReportPayload;
  userTier: UserTier;
  onClose: () => void;
}

const TASK_ROUTES: Record<string, { to: string; label: string }> = {
  flashcard: { to: '/flashcard', label: '闪卡复习' },
  blank: { to: '/mistakes', label: '靶向填空' },
  push: { to: '/push', label: '智能推题' },
};

export function DailyReportDetail({ payload, userTier, onClose }: DetailProps) {
  const tasks = Object.entries(payload.task_ids)
    .filter(([, id]) => id)
    .map(([key]) => TASK_ROUTES[key])
    .filter(Boolean);

  return (
    <div className="absolute inset-0 z-10 flex animate-flip-in flex-col rounded-[20px] bg-white/95 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/80 px-4 py-3">
        <p className="text-sm font-extrabold text-ink">
          每日学情反馈 · {userTier === 'paid' ? '完整版' : '精简版'}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1 hover:bg-macaron-peach/30"
          aria-label="返回"
        >
          <X className="h-5 w-5 text-ink-muted" strokeWidth={2} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-4 flex items-start gap-3">
          <Sparkles className="h-8 w-8 shrink-0 text-macaron-deep-peach" strokeWidth={2} />
          <p className="flex-1 text-sm font-medium leading-relaxed text-ink-secondary">
            {payload.rendered_text}
          </p>
        </div>
        {tasks.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-bold text-ink-muted">推荐练习</p>
            {tasks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className="cute-interactive flex items-center justify-between rounded-[18px] bg-macaron-lavender/40 p-3 text-sm font-semibold text-macaron-deep-lavender ring-1 ring-white/70"
                data-base-bg="rgba(232, 222, 255, 0.4)"
                data-hover-bg="rgba(212, 238, 255, 0.45)"
              >
                {label}
                <ChevronRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
