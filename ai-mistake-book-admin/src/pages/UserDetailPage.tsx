import { Navigate, useParams } from 'react-router-dom';
import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { Badge, PageTitle } from '@/components/ui';
import type { UserPermissionOverride } from '@/types/admin';
import type { UserStatus, UserTier } from '@/types/shared';
import { formatDateTime } from '@/utils/storage';

export function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  useAdminStore((s) => s.refreshKey);
  const updateStatus = useAdminStore((s) => s.updateUserStatus);
  const updateTier = useAdminStore((s) => s.updateUserTier);
  const updatePermissions = useAdminStore((s) => s.updateUserPermissions);
  const deleteMistake = useAdminStore((s) => s.deleteMistake);

  const user = userId ? adminMockApi.getUser(userId) : undefined;
  if (!user) return <Navigate to="/users" replace />;

  const override = user.permissionOverride ?? {};

  const setFeature = (key: keyof NonNullable<UserPermissionOverride['features']>, val: boolean) => {
    updatePermissions(user.id, {
      ...override,
      features: { ...override.features, [key]: val },
    });
  };

  return (
    <div>
      <PageTitle
        title={user.profile.nickname}
        desc={`${user.id} · 最后活跃 ${formatDateTime(user.lastActiveAt)}`}
      />

      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <div className="admin-card p-4 space-y-4">
          <h3 className="font-semibold text-slate-800">状态与权限</h3>
          <label className="block">
            <span className="admin-label">账号状态</span>
            <select
              className="admin-input"
              value={user.status}
              onChange={(e) => updateStatus(user.id, e.target.value as UserStatus)}
            >
              <option value="active">正常</option>
              <option value="disabled">停用</option>
              <option value="frozen">冻结</option>
            </select>
          </label>
          <label className="block">
            <span className="admin-label">会员等级</span>
            <select
              className="admin-input"
              value={user.tier}
              onChange={(e) => updateTier(user.id, e.target.value as UserTier)}
            >
              <option value="free">免费</option>
              <option value="paid">付费</option>
            </select>
          </label>
        </div>

        <div className="admin-card p-4">
          <h3 className="font-semibold text-slate-800 mb-2">CSM 快照</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">冷启动</dt>
              <dd className="font-medium capitalize">{user.csm.cold_start_status}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">今日录入</dt>
              <dd>{user.csm.todayEntryCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">今日复练</dt>
              <dd>{user.csm.todayPracticeCount}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">待复习闪卡</dt>
              <dd>{user.flashcardQueue.length}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="admin-card p-4 mb-4">
        <h3 className="font-semibold text-slate-800 mb-3">用户级功能覆盖（优先于全局）</h3>
        <div className="grid sm:grid-cols-2 gap-2 text-sm">
          {(['upload', 'flashcard', 'blankPractice', 'push', 'knowledgeGraph'] as const).map((key) => {
            const globalVal = adminMockApi.getPlatformConfig().features[key];
            const val = override.features?.[key] ?? globalVal;
            return (
              <label key={key} className="flex items-center justify-between p-2 rounded-lg bg-slate-50">
                <span>{key}</span>
                <input
                  type="checkbox"
                  checked={val}
                  onChange={(e) => setFeature(key, e.target.checked)}
                />
              </label>
            );
          })}
        </div>
        <button
          type="button"
          className="admin-btn-secondary text-xs mt-3"
          onClick={() => updatePermissions(user.id, undefined)}
        >
          清除覆盖，恢复全局配置
        </button>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 font-semibold text-slate-800">
          错题列表 ({user.mistakes.length})
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500">
            <tr>
              <th className="px-4 py-2 text-left">标题</th>
              <th className="px-4 py-2 text-left">科目</th>
              <th className="px-4 py-2 text-left">掌握度</th>
              <th className="px-4 py-2 text-left">状态</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {user.mistakes.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-2 font-medium truncate max-w-[200px]">{m.title}</td>
                <td className="px-4 py-2">{m.subject}</td>
                <td className="px-4 py-2">{(m.mastery_level * 100).toFixed(0)}%</td>
                <td className="px-4 py-2">
                  <Badge tone={m.distillation_status === 'completed' ? 'green' : 'amber'}>
                    {m.distillation_status}
                  </Badge>
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    className="text-xs text-red-500 hover:underline"
                    onClick={() => {
                      if (window.confirm('确定删除该错题？')) {
                        deleteMistake(user.id, m.id);
                      }
                    }}
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
