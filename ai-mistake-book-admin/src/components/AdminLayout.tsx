import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import clsx from 'clsx';
import { useAdminStore } from '@/store/useAdminStore';

const nav = [
  { to: '/', icon: LayoutDashboard, label: '概览' },
  { to: '/users', icon: Users, label: '用户管理' },
  { to: '/permissions', icon: Shield, label: '权限控制' },
  { to: '/data/mistakes', icon: BookOpen, label: '错题数据' },
  { to: '/data/behavior', icon: Activity, label: '行为数据' },
  { to: '/config', icon: Settings, label: '配置中心' },
  { to: '/audit', icon: FileText, label: '操作日志' },
];

export function AdminLayout() {
  const logout = useAdminStore((s) => s.logout);
  const session = useAdminStore((s) => s.session);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 shrink-0 bg-sidebar text-slate-200 flex flex-col">
        <div className="px-4 py-5 border-b border-slate-700">
          <p className="text-xs text-slate-400 font-medium">AI 智能错题本</p>
          <h1 className="text-lg font-bold text-white mt-0.5">管理控制台</h1>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition',
                  isActive
                    ? 'bg-sidebar-active text-white'
                    : 'text-slate-400 hover:bg-sidebar-hover hover:text-slate-100'
                )
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-700">
          <p className="text-xs text-slate-500 px-3 mb-2 truncate">{session?.username}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-sidebar-hover hover:text-red-300 transition"
          >
            <LogOut className="w-4 h-4" />
            退出登录
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0">
          <p className="text-sm text-slate-500">
            Mock 管理接口 · 与用户端共用 <code className="text-xs bg-slate-100 px-1 rounded">platform-config-v1</code>
          </p>
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            演示模式
          </span>
        </header>
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
