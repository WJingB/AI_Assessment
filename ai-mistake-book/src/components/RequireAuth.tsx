import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';

export function RequireAuth() {
  const restoreAuth = useAppStore((s) => s.restoreAuth);
  const session = useAppStore((s) => s.session);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    restoreAuth();
    setReady(true);
  }, [restoreAuth]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        加载中…
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
