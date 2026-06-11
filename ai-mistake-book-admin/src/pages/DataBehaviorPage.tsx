import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { PageTitle } from '@/components/ui';
import { formatDateTime } from '@/utils/storage';

export function DataBehaviorPage() {
  useAdminStore((s) => s.refreshKey);
  const logs = adminMockApi.listAllBehaviorLogs();
  const users = adminMockApi.listUsers();
  const nameMap = Object.fromEntries(users.map((u) => [u.id, u.profile.nickname]));

  return (
    <div>
      <PageTitle title="行为数据" desc="用户端练习、录入等行为 Mock 记录" />
      <div className="admin-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">用户</th>
              <th className="px-4 py-3 text-left">行为</th>
              <th className="px-4 py-3 text-left">详情</th>
              <th className="px-4 py-3 text-left">时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                  暂无行为记录
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">{nameMap[l.userId] ?? l.userId}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.action}</td>
                  <td className="px-4 py-3">{l.detail}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(l.timestamp)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
