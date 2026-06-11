import { useState } from 'react';
import { DEFAULT_PLATFORM_CONFIG } from '@/constants/platformConfig';
import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { PageTitle, ToggleRow } from '@/components/ui';
import type { PlatformConfig } from '@/types/admin';

export function ConfigPage() {
  useAdminStore((s) => s.refreshKey);
  const save = useAdminStore((s) => s.savePlatformConfig);
  const resetDemo = useAdminStore((s) => s.resetDemo);
  const [draft, setDraft] = useState<PlatformConfig>(() => adminMockApi.getPlatformConfig());

  const handleSave = () => {
    save(draft);
    alert('配置已同步至 platform-config-v1');
  };

  return (
    <div>
      <PageTitle
        title="配置中心"
        desc="LLM 策略、配额参数与用户端展示配置"
        action={
          <button type="button" className="admin-btn-primary" onClick={handleSave}>
            保存并下发
          </button>
        }
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="admin-card p-4 space-y-3">
          <h3 className="font-semibold text-slate-800">LLM / Mock 策略</h3>
          <p className="text-xs text-slate-500">
            遵循《密钥与 Mock 策略》：Key 不进仓库；forceMock 可强制用户端走 Mock
          </p>
          <label className="block">
            <span className="admin-label">forceMock</span>
            <select
              className="admin-input"
              value={
                draft.llm.forceMock === null ? 'env' : draft.llm.forceMock ? 'true' : 'false'
              }
              onChange={(e) => {
                const v = e.target.value;
                setDraft((d) => ({
                  ...d,
                  llm: {
                    ...d.llm,
                    forceMock: v === 'env' ? null : v === 'true',
                  },
                }));
              }}
            >
              <option value="env">遵循用户端 .env</option>
              <option value="true">强制 Mock</option>
              <option value="false">允许真实 API（需 Key）</option>
            </select>
          </label>
          <label className="block">
            <span className="admin-label">VITE_LLM_MODEL</span>
            <input
              className="admin-input font-mono text-xs"
              value={draft.llm.model}
              onChange={(e) =>
                setDraft((d) => ({ ...d, llm: { ...d.llm, model: e.target.value } }))
              }
            />
          </label>
          <label className="block">
            <span className="admin-label">Base URL</span>
            <input
              className="admin-input font-mono text-xs"
              value={draft.llm.baseUrl}
              onChange={(e) =>
                setDraft((d) => ({ ...d, llm: { ...d.llm, baseUrl: e.target.value } }))
              }
            />
          </label>
        </div>

        <div className="admin-card p-4 space-y-3">
          <h3 className="font-semibold text-slate-800">配额参数</h3>
          <label className="block">
            <span className="admin-label">免费每日推题上限</span>
            <input
              type="number"
              className="admin-input"
              value={draft.quotas.freeDailyPushLimit}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  quotas: { ...d.quotas, freeDailyPushLimit: Number(e.target.value) },
                }))
              }
            />
          </label>
          <label className="block">
            <span className="admin-label">付费每日推题上限</span>
            <input
              type="number"
              className="admin-input"
              value={draft.quotas.paidDailyPushLimit}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  quotas: { ...d.quotas, paidDailyPushLimit: Number(e.target.value) },
                }))
              }
            />
          </label>
          <label className="block">
            <span className="admin-label">免费每日填空次数</span>
            <input
              type="number"
              className="admin-input"
              value={draft.quotas.freeDailyBlankLimit}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  quotas: { ...d.quotas, freeDailyBlankLimit: Number(e.target.value) },
                }))
              }
            />
          </label>
        </div>

        <div className="admin-card p-4 lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-3">展示配置</h3>
          <label className="block mb-3">
            <span className="admin-label">应用标题</span>
            <input
              className="admin-input"
              value={draft.display.appTitle}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  display: { ...d.display, appTitle: e.target.value },
                }))
              }
            />
          </label>
          <ToggleRow
            label="高峰提示"
            checked={draft.display.peakHourHint}
            onChange={(v) =>
              setDraft((d) => ({ ...d, display: { ...d.display, peakHourHint: v } }))
            }
          />
          <ToggleRow
            label="演示晚间复盘按钮"
            checked={draft.display.demoEveningButton}
            onChange={(v) =>
              setDraft((d) => ({ ...d, display: { ...d.display, demoEveningButton: v } }))
            }
          />
        </div>
      </div>

      <div className="mt-6 admin-card p-4 border-amber-200 bg-amber-50/50">
        <h3 className="font-semibold text-amber-900 text-sm">演示数据</h3>
        <p className="text-xs text-amber-800 mt-1 mb-3">重置用户 Mock 数据与默认平台配置</p>
        <button
          type="button"
          className="admin-btn-secondary text-xs border-amber-200"
          onClick={() => {
            if (window.confirm('确定重置全部演示数据？')) {
              resetDemo();
              setDraft(DEFAULT_PLATFORM_CONFIG);
            }
          }}
        >
          重置演示数据
        </button>
      </div>
    </div>
  );
}
