import { Crown, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

export function UpgradeModal() {
  const show = useAppStore((s) => s.showUpgradeModal);
  const message = useAppStore((s) => s.upgradeMessage);
  const userTier = useAppStore((s) => s.userTier);
  const close = useAppStore((s) => s.closeUpgrade);
  const setTier = useAppStore((s) => s.setUserTier);

  if (!show) return null;

  return (
    <div className="modal-overlay items-center">
      <div className="modal-panel animate-flip-in max-h-none">
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 rounded-full p-1 hover:bg-macaron-peach/30"
          aria-label="关闭"
        >
          <X className="h-5 w-5 text-ink-muted" strokeWidth={2} />
        </button>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-macaron-lemon to-macaron-peach shadow-macaron-peach">
            <Crown className="h-8 w-8 text-macaron-deep-peach" strokeWidth={2} />
          </div>
          <h3 className="mb-2 text-lg font-extrabold text-ink">升级解锁完整能力</h3>
          <p className="mb-4 text-sm font-medium leading-relaxed text-ink-muted">{message}</p>
          <ul className="mb-5 space-y-1.5 rounded-[18px] bg-macaron-lavender/35 p-3 text-left text-xs font-medium text-ink-secondary ring-1 ring-white/70">
            <li>靶向填空全量 + CSM 完整回写</li>
            <li>边界试探 / 变式陷阱自适应推题</li>
            <li>完整学情反馈卡片与 22:30 拦截复练</li>
            <li>深度解析优先队列（当日可用）</li>
          </ul>
          <div className="flex flex-col gap-2">
            {userTier === 'free' ? (
              <button
                type="button"
                className="btn-primary w-full"
                onClick={() => {
                  setTier('paid');
                  close();
                }}
              >
                演示：切换为付费用户
              </button>
            ) : (
              <button type="button" className="btn-primary w-full" onClick={close}>
                知道了
              </button>
            )}
            <button type="button" className="btn-secondary w-full" onClick={close}>
              稍后再说
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
