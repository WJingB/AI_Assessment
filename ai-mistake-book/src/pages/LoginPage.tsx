import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { LogIn } from 'lucide-react';
import { PageShell } from '@/components/PageShell';
import { DEMO_USER_PASSWORD } from '@/types/auth';
import { ensureAdminDatabase, listLoginUsers } from '@/services/userAuth';
import { useAppStore } from '@/store/useAppStore';
import type { AppUserRecord } from '@/types/auth';

const statusLabel = {
  active: '可登录',
  disabled: '已停用',
  frozen: '已冻结',
} as const;

export function LoginPage() {
  const navigate = useNavigate();
  const login = useAppStore((s) => s.login);
  const session = useAppStore((s) => s.session);

  const [users, setUsers] = useState<AppUserRecord[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [password, setPassword] = useState(DEMO_USER_PASSWORD);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session) {
      navigate('/', { replace: true });
    }
  }, [session, navigate]);

  useEffect(() => {
    ensureAdminDatabase();
    const list = listLoginUsers();
    setUsers(list);
    const firstActive = list.find((u) => u.status === 'active');
    if (firstActive) setSelectedId(firstActive.id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedId) {
      setError('请选择账号');
      return;
    }
    setLoading(true);
    const result = await login(selectedId, password);
    setLoading(false);
    if (result.ok) {
      navigate('/', { replace: true });
    } else {
      setError(result.error ?? '登录失败');
    }
  };

  return (
    <div className="app-page-bg mx-auto flex min-h-[100dvh] max-w-lg flex-col px-5 py-10">
      <PageShell className="flex flex-1 flex-col justify-center">
        <div className="app-enter mb-10 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-400 to-primary-500 text-xl font-extrabold text-white shadow-primary-glow">
            📚
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">AI 智能错题本</h1>
          <p className="mt-2 text-sm font-medium text-ink-muted">登录后开始学习</p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="app-enter app-card p-6">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-ink-secondary">选择账号（与管理端用户一致）</p>
              <div className="mt-3 space-y-2">
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    disabled={u.status !== 'active'}
                    onClick={() => setSelectedId(u.id)}
                    className={clsx(
                      'w-full rounded-[18px] p-4 text-left ring-1 transition-all duration-300 ease-fluid',
                      selectedId === u.id
                        ? 'bg-macaron-peach/60 ring-macaron-peach shadow-soft'
                        : 'bg-white/70 ring-white/80 hover:bg-macaron-sky/30',
                      u.status !== 'active' && 'cursor-not-allowed opacity-50'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">{u.profile.nickname}</p>
                        <p className="mt-0.5 text-xs font-medium text-ink-muted">
                          {u.profile.grade} · {u.profile.subject}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-ink-faint">{u.id}</p>
                      </div>
                      <span
                        className={clsx(
                          'shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold',
                          u.status === 'active'
                            ? 'bg-macaron-mint/70 text-macaron-deep-mint ring-1 ring-white/60'
                            : u.status === 'frozen'
                              ? 'bg-macaron-sky/50 text-macaron-deep-sky ring-1 ring-white/60'
                              : 'bg-macaron-lemon/70 text-[#B8962E] ring-1 ring-white/60'
                        )}
                      >
                        {statusLabel[u.status]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-ink-secondary">密码</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field mt-2"
                autoComplete="current-password"
              />
              <p className="mt-2 text-[10px] font-medium text-ink-faint">
                演示账号默认密码：{DEMO_USER_PASSWORD}
              </p>
            </label>

            {error && (
              <p className="rounded-[18px] bg-macaron-pink/50 px-3 py-2 text-xs font-medium text-macaron-deep-pink ring-1 ring-white/70">
                {error}
              </p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              <LogIn className="h-4 w-4" strokeWidth={2} />
              {loading ? '登录中…' : '登录'}
            </button>
          </div>
        </form>

        <p className="app-enter mt-8 text-center text-[10px] leading-relaxed text-ink-faint">
          账号数据与管理端共用 admin-console-v1
          <br />
          管理员可在控制台修改用户状态与会员等级
        </p>
      </PageShell>
    </div>
  );
}
