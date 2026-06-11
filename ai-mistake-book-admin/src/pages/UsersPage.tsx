import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { Badge, PageTitle } from '@/components/ui';
import { formatDateTime } from '@/utils/storage';

const statusTone = {
  active: 'green',
  disabled: 'amber',
  frozen: 'red',
} as const;

export function UsersPage() {
  useAdminStore((s) => s.refreshKey);
  const users = adminMockApi.listUsers();

  return (
    <div>
      <PageTitle title="用户管理" desc="查看用户列表、会员等级与账号状态" />
      <div className="admin-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">用户</th>
              <th className="px-4 py-3 font-semibold">年级/学科</th>
              <th className="px-4 py-3 font-semibold">会员</th>
              <th className="px-4 py-3 font-semibold">状态</th>
              <th className="px-4 py-3 font-semibold">错题</th>
              <th className="px-4 py-3 font-semibold">最近活跃</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{u.profile.nickname}</p>
                  <p className="text-xs text-slate-400 font-mono">{u.id}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {u.profile.grade} · {u.profile.subject}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={u.tier === 'paid' ? 'amber' : 'gray'}>
                    {u.tier === 'paid' ? '付费' : '免费'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={statusTone[u.status]}>
                    {u.status === 'active' ? '正常' : u.status === 'disabled' ? '停用' : '冻结'}
                  </Badge>
                </td>
                <td className="px-4 py-3 tabular-nums">{u.mistakes.length}</td>
                <td className="px-4 py-3 text-slate-500 text-xs">{formatDateTime(u.lastActiveAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/users/${u.id}`}
                    className="inline-flex items-center text-accent text-xs font-semibold hover:underline"
                  >
                    管理
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
