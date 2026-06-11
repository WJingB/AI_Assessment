import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { Badge, PageTitle } from '@/components/ui';
import { formatDateTime } from '@/utils/storage';

const actionLabel: Record<string, string> = {
  login: '登录',
  logout: '登出',
  'user.status': '用户状态',
  'user.tier': '会员等级',
  'user.permission': '用户权限',
  'config.update': '配置更新',
  'data.delete_mistake': '删除错题',
  'data.delete_user': '删除用户',
};

export function AuditLogsPage() {
  useAdminStore((s) => s.refreshKey);
  const logs = adminMockApi.listAuditLogs();

  return (
    <div>
      <PageTitle title="操作日志" desc="管理员操作审计（Mock 持久化，最多 200 条）" />
      <div className="admin-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">时间</th>
              <th className="px-4 py-3 text-left">管理员</th>
              <th className="px-4 py-3 text-left">操作</th>
              <th className="px-4 py-3 text-left">对象</th>
              <th className="px-4 py-3 text-left">详情</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  暂无日志，登录或修改配置后将自动记录
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {formatDateTime(l.timestamp)}
                  </td>
                  <td className="px-4 py-3">{l.adminUsername}</td>
                  <td className="px-4 py-3">
                    <Badge tone="blue">{actionLabel[l.action] ?? l.action}</Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{l.target}</td>
                  <td className="px-4 py-3 text-slate-600">{l.detail}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
