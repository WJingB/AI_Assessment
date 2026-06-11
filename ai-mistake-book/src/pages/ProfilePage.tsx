import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, GitBranch, LogOut, Pencil, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { PageShell } from '@/components/PageShell';
import { ProfileEditModal } from '@/components/ProfileEditModal';
import { useAppStore } from '@/store/useAppStore';
import { getRuntimeMode } from '@/services/llmService';

const menuItems = [
  { to: '/mistakes', icon: BookOpen, title: '我的错题本', desc: '查看、复习与管理全部错题' },
  { to: '/knowledge-graph', icon: GitBranch, title: '知识图谱', desc: '可视化掌握度与知识点关联' },
];

function profileSubtitle(profile: { grade: string; subject: string; school: string }) {
  const parts = [profile.grade, profile.subject];
  if (profile.school) parts.push(profile.school);
  parts.push('AI 智能错题本');
  return parts.join(' · ');
}

export function ProfilePage() {
  const userTier = useAppStore((s) => s.userTier);
  const setUserTier = useAppStore((s) => s.setUserTier);
  const logout = useAppStore((s) => s.logout);
  const userProfile = useAppStore((s) => s.userProfile);
  const setUserProfile = useAppStore((s) => s.setUserProfile);
  const mistakes = useAppStore((s) => s.mistakes);
  const csm = useAppStore((s) => s.csm);
  const flashcardQueue = useAppStore((s) => s.flashcardQueue);
  const mode = getRuntimeMode();
  const [editOpen, setEditOpen] = useState(false);

  return (
    <PageShell>
      <section className="app-enter app-card relative p-5">
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="btn-ghost absolute right-3 top-3 !px-3 !py-1.5 text-xs font-semibold text-macaron-deep-peach"
        >
          <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
          编辑
        </button>

        <div className="flex items-center gap-4 pr-14">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-400 to-primary-500 text-2xl font-extrabold text-white shadow-primary-glow">
            {userProfile.nickname.slice(0, 1) || '学'}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-extrabold tracking-tight text-ink">{userProfile.nickname}</h2>
            <p className="mt-1 line-clamp-2 text-xs font-medium text-ink-muted">
              {profileSubtitle(userProfile)}
            </p>
            <span
              className={clsx(
                'mt-2 inline-block rounded-md px-2.5 py-0.5 text-[10px] font-semibold',
                userTier === 'paid'
                  ? 'bg-macaron-peach/70 text-macaron-deep-peach ring-1 ring-white/60'
                  : 'bg-macaron-sky/50 text-macaron-deep-sky ring-1 ring-white/60'
              )}
            >
              {userTier === 'paid' ? '付费会员' : '免费用户'}
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="app-stat-tile !py-3" style={{ backgroundColor: 'rgba(255, 232, 214, 0.75)' }}>
            <p className="text-xl font-extrabold tabular-nums text-macaron-deep-peach">{mistakes.length}</p>
            <p className="stat-label">累计错题</p>
          </div>
          <div className="app-stat-tile !py-3" style={{ backgroundColor: 'rgba(212, 238, 255, 0.75)' }}>
            <p className="text-xl font-extrabold tabular-nums text-macaron-deep-sky">{csm.weekEntryCount}</p>
            <p className="stat-label">本周录入</p>
          </div>
          <div className="app-stat-tile !py-3" style={{ backgroundColor: 'rgba(212, 245, 233, 0.75)' }}>
            <p className="text-xl font-extrabold tabular-nums text-macaron-deep-mint">{flashcardQueue.length}</p>
            <p className="stat-label">待复习</p>
          </div>
        </div>
      </section>

      <section className="app-enter app-card p-5">
        <h3 className="text-sm font-extrabold text-ink">学习档案</h3>
        <dl className="mt-4 space-y-3 text-sm">
          {userProfile.school && (
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-ink-muted">学校</dt>
              <dd className="truncate text-right font-semibold text-ink">{userProfile.school}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-muted">冷启动状态</dt>
            <dd className="font-semibold capitalize text-ink">{csm.cold_start_status}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">今日录入</dt>
            <dd className="font-semibold tabular-nums text-ink">{csm.todayEntryCount} 道</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">今日复练</dt>
            <dd className="font-semibold tabular-nums text-ink">{csm.todayPracticeCount} 次</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">运行模式</dt>
            <dd className="font-semibold text-ink">{mode === 'mock' ? 'Mock 演示' : '真实 API'}</dd>
          </div>
        </dl>
      </section>

      <section className="app-enter app-card p-5">
        <h3 className="text-sm font-extrabold text-ink">功能入口</h3>
        <div className="mt-3 space-y-1">
          {menuItems.map(({ to, icon: Icon, title, desc }) => (
            <Link
              key={to}
              to={to}
              className="cute-interactive flex items-center gap-3 rounded-[18px] p-3 transition-all duration-300 ease-fluid hover:bg-macaron-sky/25 active:scale-[0.99]"
              data-base-bg="transparent"
              data-hover-bg="rgba(212, 238, 255, 0.25)"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-macaron-peach/50 ring-1 ring-white/80">
                <Icon className="h-5 w-5 text-macaron-deep-peach" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="truncate text-xs font-medium text-ink-muted">{desc}</p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-ink-faint" strokeWidth={2} />
            </Link>
          ))}
        </div>
      </section>

      <section className="app-enter app-card p-5">
        <h3 className="text-sm font-extrabold text-ink">会员与权限</h3>
        <p className="mt-2 text-xs font-medium text-ink-muted">演示环境可切换付费 / 免费，体验不同功能边界</p>
        <button
          type="button"
          onClick={() => setUserTier(userTier === 'paid' ? 'free' : 'paid')}
          className="btn-secondary mt-4 w-full text-sm"
        >
          <Sparkles className="h-4 w-4" strokeWidth={2} />
          切换为{userTier === 'paid' ? '免费' : '付费'}用户
        </button>
      </section>

      <section className="app-enter relative z-50 mb-24 app-card p-5">
        <button
          type="button"
          onClick={() => logout()}
          className="btn-secondary w-full text-sm text-macaron-deep-pink hover:bg-macaron-pink/30"
        >
          <LogOut className="h-4 w-4" strokeWidth={2} />
          退出登录
        </button>
      </section>

      <ProfileEditModal
        open={editOpen}
        profile={userProfile}
        onClose={() => setEditOpen(false)}
        onSave={setUserProfile}
      />
    </PageShell>
  );
}
