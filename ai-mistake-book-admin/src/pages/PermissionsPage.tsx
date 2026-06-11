import { useState } from 'react';
import { DEFAULT_PLATFORM_CONFIG } from '@/constants/platformConfig';
import { adminMockApi } from '@/services/mockApi';
import { useAdminStore } from '@/store/useAdminStore';
import { PageTitle, ToggleRow } from '@/components/ui';
import type { PlatformConfig } from '@/types/admin';

export function PermissionsPage() {
  useAdminStore((s) => s.refreshKey);
  const save = useAdminStore((s) => s.savePlatformConfig);
  const [draft, setDraft] = useState<PlatformConfig>(() => adminMockApi.getPlatformConfig());

  const sync = () => setDraft(adminMockApi.getPlatformConfig());

  const handleSave = () => {
    save(draft);
    alert('权限配置已保存，用户端刷新后生效（共用 platform-config-v1）');
  };

  const reset = () => {
    setDraft({ ...DEFAULT_PLATFORM_CONFIG, updatedAt: Date.now() });
  };

  return (
    <div>
      <PageTitle
        title="权限控制"
        desc="配置用户端功能权限、底栏菜单与操作权限"
        action={
          <div className="flex gap-2">
            <button type="button" className="admin-btn-secondary" onClick={sync}>
              重新加载
            </button>
            <button type="button" className="admin-btn-primary" onClick={handleSave}>
              保存配置
            </button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="admin-card p-4">
          <h3 className="font-semibold text-slate-800 mb-1">功能权限</h3>
          <p className="text-xs text-slate-500 mb-3">对应用户端各模块开关</p>
          {(Object.keys(draft.features) as (keyof PlatformConfig['features'])[]).map((key) => (
            <ToggleRow
              key={key}
              label={key}
              checked={draft.features[key]}
              onChange={(v) =>
                setDraft((d) => ({ ...d, features: { ...d.features, [key]: v } }))
              }
            />
          ))}
        </div>

        <div className="space-y-4">
          <div className="admin-card p-4">
            <h3 className="font-semibold text-slate-800 mb-1">底栏菜单</h3>
            {(Object.keys(draft.menus) as (keyof PlatformConfig['menus'])[]).map((key) => (
              <ToggleRow
                key={key}
                label={key}
                checked={draft.menus[key]}
                onChange={(v) =>
                  setDraft((d) => ({ ...d, menus: { ...d.menus, [key]: v } }))
                }
              />
            ))}
          </div>

          <div className="admin-card p-4">
            <h3 className="font-semibold text-slate-800 mb-1">操作权限</h3>
            {(Object.keys(draft.operations) as (keyof PlatformConfig['operations'])[]).map(
              (key) => (
                <ToggleRow
                  key={key}
                  label={key}
                  checked={draft.operations[key]}
                  onChange={(v) =>
                    setDraft((d) => ({
                      ...d,
                      operations: { ...d.operations, [key]: v },
                    }))
                  }
                />
              )
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button type="button" className="admin-btn-secondary text-xs" onClick={reset}>
          恢复默认权限
        </button>
      </div>
    </div>
  );
}
