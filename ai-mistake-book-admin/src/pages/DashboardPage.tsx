import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { PageTitle, StatCard } from '@/components/ui';

export function DashboardPage() {
  useAdminStore((s) => s.refreshKey);
  const stats = adminMockApi.getDashboardStats();
  const config = adminMockApi.getPlatformConfig();

  return (
    <div>
      <PageTitle
        title="运营概览"
        desc="与用户端业务字段对齐的 Mock 数据统计"
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="注册用户" value={stats.userTotal} hint={`活跃 ${stats.userActive}`} tone="blue" />
        <StatCard label="错题总量" value={stats.mistakeTotal} tone="violet" />
        <StatCard label="今日复练" value={stats.practiceToday} tone="green" />
        <StatCard label="操作日志" value={stats.auditTotal} tone="amber" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="admin-card p-4">
          <h3 className="font-semibold text-slate-800 mb-3">LLM 策略</h3>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">强制 Mock</dt>
              <dd className="font-medium">
                {config.llm.forceMock === null
                  ? '遵循用户端 .env'
                  : config.llm.forceMock
                    ? '是'
                    : '否'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">模型</dt>
              <dd className="font-mono text-xs">{config.llm.model}</dd>
            </div>
          </dl>
        </div>
        <div className="admin-card p-4">
          <h3 className="font-semibold text-slate-800 mb-3">功能开关快照</h3>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(config.features).map(([k, v]) => (
              <span
                key={k}
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  v ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {k}: {v ? '开' : '关'}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
