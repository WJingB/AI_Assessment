import { NavLink, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { Home, PlusCircle, Target, User } from 'lucide-react';
import { getRuntimeMode } from '@/services/llmService';
import { getDisplayConfig, isMenuEnabled } from '@/utils/platformConfig';
import { useAppStore } from '@/store/useAppStore';
import clsx from 'clsx';

const allNavItems = [
  { to: '/', icon: Home, label: '首页', menuKey: 'home' as const, activeClass: 'nav-link-active-home' },
  { to: '/upload', icon: PlusCircle, label: '录入', menuKey: 'upload' as const, activeClass: 'nav-link-active-upload' },
  { to: '/push', icon: Target, label: '推题', menuKey: 'push' as const, activeClass: 'nav-link-active-push' },
  { to: '/profile', icon: User, label: '我的', menuKey: 'profile' as const, activeClass: 'nav-link-active-profile' },
];

export function Layout() {
  const mode = getRuntimeMode();
  const display = getDisplayConfig();
  const navItems = allNavItems.filter((item) => isMenuEnabled(item.menuKey));
  const syncUserTierFromAdmin = useAppStore((s) => s.syncUserTierFromAdmin);

  useEffect(() => {
    syncUserTierFromAdmin();
  }, [syncUserTierFromAdmin]);

  return (
    <div className="mx-auto flex min-h-[100dvh] max-w-lg flex-col">
      <header className="sticky top-0 z-30 px-5 pt-5 pb-3">
        <div className="flex items-center gap-3 rounded-[20px] bg-white/75 px-4 py-3 shadow-macaron-peach ring-1 ring-white/90 backdrop-blur-xl">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-400 to-primary-500 text-base font-extrabold text-white shadow-primary-glow">
            📚
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold tracking-tight text-ink">{display.appTitle}</h1>
            <p className="truncate text-[11px] font-semibold text-ink-muted">
              {mode === 'mock' ? display.subtitleMock : display.subtitleReal}
            </p>
          </div>
        </div>
      </header>

      <main className="app-page-bg flex-1 px-5 py-2 pb-28">
        <Outlet />
      </main>

      {navItems.length > 0 && (
        <nav className="nav-pill" aria-label="主导航">
          <div className="nav-pill-inner">
            {navItems.map(({ to, icon: Icon, label, activeClass }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  clsx('nav-link', isActive ? ['nav-link-active', activeClass] : 'nav-link-inactive')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
