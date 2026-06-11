import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Compass, HelpCircle, History } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import type { PushQuestion } from '@/types';
import { getPushLimit } from '@/utils/quota';

const typeConfig: Record<
  PushQuestion['type'],
  { label: string; icon: typeof Compass; color: string }
> = {
  boundary: {
    label: '边界试探',
    icon: Compass,
    color: 'bg-macaron-sky/60 text-macaron-deep-sky ring-1 ring-white/60',
  },
  variant_trap: {
    label: '变式陷阱',
    icon: AlertTriangle,
    color: 'bg-macaron-peach/60 text-macaron-deep-peach ring-1 ring-white/60',
  },
  probe: {
    label: '探针定级',
    icon: HelpCircle,
    color: 'bg-macaron-lavender/60 text-macaron-deep-lavender ring-1 ring-white/60',
  },
  history: {
    label: '历史错题',
    icon: History,
    color: 'bg-macaron-lemon/60 text-[#B8962E] ring-1 ring-white/60',
  },
};

export function PushPage() {
  const navigate = useNavigate();
  const userTier = useAppStore((s) => s.userTier);
  const pushQuestions = useAppStore((s) => s.pushQuestions);
  const csm = useAppStore((s) => s.csm);
  const refreshPush = useAppStore((s) => s.refreshPush);
  const incrementPushView = useAppStore((s) => s.incrementPushView);
  const syncUserTierFromAdmin = useAppStore((s) => s.syncUserTierFromAdmin);
  const todayPushViewCount = useAppStore((s) => s.todayPushViewCount);
  const todayPushDate = useAppStore((s) => s.todayPushDate);
  const probeCompleted = useAppStore((s) => s.probeCompleted);
  const limit = getPushLimit(userTier);

  useEffect(() => {
    syncUserTierFromAdmin();
    void refreshPush();
  }, [refreshPush, syncUserTierFromAdmin, userTier, csm.cold_start_status]);

  const today = new Date().toISOString().slice(0, 10);
  const todayViews = todayPushDate === today ? todayPushViewCount : 0;
  const canViewMorePush = useAppStore((s) => s.canViewMorePush);

  const handleQuestionClick = (q: PushQuestion) => {
    if (userTier === 'free' && !canViewMorePush()) {
      incrementPushView();
      return;
    }
    if (canViewMorePush()) {
      incrementPushView();
    }

    if (q.type === 'history') {
      navigate(`/mistake/${q.id.replace('history-', '')}`);
      return;
    }
    navigate(`/push/${q.id}`);
  };

  const needsProbe =
    userTier === 'paid' && csm.cold_start_status === 'probing' && !probeCompleted;

  return (
    <PageShell>
      <header className="app-enter">
        <span className="app-section-tag bg-macaron-lemon/70 text-[#B8962E]">智能推题</span>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-ink">自适应推题</h2>
            <p className="mt-1 text-xs font-medium text-ink-muted">
              {userTier === 'paid'
                ? '基于 CSM + 知识图谱检索'
                : '免费版：按录入时间展示历史错题'}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-macaron-sky/60 px-3 py-1 text-xs font-semibold tabular-nums text-macaron-deep-sky ring-1 ring-white/70">
            今日 {todayViews}/{limit}
          </span>
        </div>
      </header>

      {needsProbe && (
        <Link
          to="/probe"
          className="app-enter card-cute cute-interactive block p-4"
          data-base-bg="rgba(255, 255, 255, 0.85)"
          data-hover-bg="rgba(232, 222, 255, 0.55)"
          style={{ backgroundColor: 'rgba(232, 222, 255, 0.35)' }}
        >
          <p className="text-sm font-semibold text-macaron-deep-lavender">冷启动：完成探针测试题定级</p>
          <p className="mt-1 text-xs font-medium text-ink-muted">2～3 道短题，约 30～60 秒/题</p>
        </Link>
      )}

      {csm.cold_start_status === 'insufficient' && userTier === 'paid' && (
        <p className="app-enter alert-banner alert-banner-warn">
          样本不足：暂仅支持单题挖空，完成更多录入后解锁变式陷阱推题
        </p>
      )}

      {todayViews >= limit && userTier === 'paid' && (
        <p className="app-enter alert-banner alert-banner-warn">
          今日推题浏览已达 {limit} 道上限，仍可查看题目详情，计数明日重置
        </p>
      )}

      <div className="space-y-3">
        {pushQuestions.map((q) => {
          const cfg = typeConfig[q.type];
          const Icon = cfg.icon;
          return (
            <button
              key={q.id}
              type="button"
              className="app-enter card-cute cute-interactive w-full bg-white/95 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-macaron-peach active:scale-[0.99]"
              data-base-bg="rgba(255, 255, 255, 0.95)"
              data-hover-bg="#FFF5F0"
              onClick={() => handleQuestionClick(q)}
            >
              <div className="flex items-start gap-3">
                <span className={`tag-pill ${cfg.color} shrink-0`}>
                  <Icon className="mr-0.5 inline h-3 w-3" strokeWidth={2.5} />
                  {cfg.label}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-ink">{q.title}</h3>
                  <p className="mt-1 text-xs font-medium text-ink-muted">
                    {q.kg_node_name} · 难度 {(q.difficulty * 100).toFixed(0)}%
                  </p>
                  {q.type === 'probe' && !probeCompleted && (
                    <Link
                      to="/probe"
                      className="mt-2 inline-block text-xs font-bold text-macaron-deep-lavender"
                      onClick={(e) => e.stopPropagation()}
                    >
                      进入探针测试 →
                    </Link>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {userTier === 'free' && (
        <p className="app-enter text-center text-xs font-medium text-ink-muted">
          不支持变式陷阱与边界试探 · 每日可浏览 ≤ 3 道
        </p>
      )}
    </PageShell>
  );
}
