import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/components/AdminLayout';
import { useAdminStore } from '@/store/useAdminStore';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { ConfigPage } from '@/pages/ConfigPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DataBehaviorPage } from '@/pages/DataBehaviorPage';
import { DataMistakesPage } from '@/pages/DataMistakesPage';
import { LoginPage } from '@/pages/LoginPage';
import { PermissionsPage } from '@/pages/PermissionsPage';
import { UserDetailPage } from '@/pages/UserDetailPage';
import { UsersPage } from '@/pages/UsersPage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const session = useAdminStore((s) => s.session);
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const init = useAdminStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:userId" element={<UserDetailPage />} />
          <Route path="permissions" element={<PermissionsPage />} />
          <Route path="data/mistakes" element={<DataMistakesPage />} />
          <Route path="data/behavior" element={<DataBehaviorPage />} />
          <Route path="config" element={<ConfigPage />} />
          <Route path="audit" element={<AuditLogsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
