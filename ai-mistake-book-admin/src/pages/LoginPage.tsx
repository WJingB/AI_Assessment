import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAdminStore } from '@/store/useAdminStore';

export function LoginPage() {
  const login = useAdminStore((s) => s.login);
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/');
    } else {
      setError('用户名或密码错误');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
      <form onSubmit={handleSubmit} className="admin-card w-full max-w-sm p-8">
        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
          <Lock className="w-6 h-6 text-accent" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">管理控制台登录</h1>
        <p className="text-sm text-slate-500 mt-1 mb-6">AI 智能错题本 · Mock 管理端</p>

        <label className="block mb-3">
          <span className="admin-label">用户名</span>
          <input
            className="admin-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />
        </label>
        <label className="block mb-4">
          <span className="admin-label">密码</span>
          <input
            type="password"
            className="admin-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

        <button type="submit" className="admin-btn-primary w-full">
          登录
        </button>
        <p className="text-[10px] text-slate-400 mt-4 text-center">
          默认账号 admin / admin123（可通过 .env.local 配置）
        </p>
      </form>
    </div>
  );
}
