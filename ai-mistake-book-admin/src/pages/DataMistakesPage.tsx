import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { Badge, PageTitle } from '@/components/ui';
import { formatDateTime } from '@/utils/storage';

export function DataMistakesPage() {
  useAdminStore((s) => s.refreshKey);
  const rows = adminMockApi.listAllMistakes();

  return (
    <div>
      <PageTitle title="错题数据" desc="全平台用户产生的错题记录（字段与用户端 MistakeItem 一致）" />
      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              <th className="px-4 py-3 text-left">用户</th>
              <th className="px-4 py-3 text-left">标题</th>
              <th className="px-4 py-3 text-left">科目</th>
              <th className="px-4 py-3 text-left">KG 节点</th>
              <th className="px-4 py-3 text-left">错因</th>
              <th className="px-4 py-3 text-left">掌握度</th>
              <th className="px-4 py-3 text-left">录入时间</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((m) => (
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">{m.userNickname}</td>
                <td className="px-4 py-3 font-medium max-w-[180px] truncate">{m.title}</td>
                <td className="px-4 py-3">{m.subject}</td>
                <td className="px-4 py-3 text-xs">{m.kg_node_name}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 flex-wrap">
                    {m.error_cause_tags.map((t) => (
                      <Badge key={t} tone="gray">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">{(m.mastery_level * 100).toFixed(0)}%</td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(m.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
