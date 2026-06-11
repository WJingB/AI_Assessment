import { useState } from 'react';
import { Moon, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DailyReportDetail, DailyReportMessage } from '@/components/DailyReportCard';
import { buildEveningReview } from '@/services/eveningReview';
import { useAppStore } from '@/store/useAppStore';

export function EveningReviewModal() {
  const show = useAppStore((s) => s.showEveningReview);
  const dismiss = useAppStore((s) => s.dismissEveningReview);
  const userTier = useAppStore((s) => s.userTier);
  const csm = useAppStore((s) => s.csm);
  const dailyReport = useAppStore((s) => s.dailyReport);
  const getTodayMistakes = useAppStore((s) => s.getTodayMistakes);
  const navigate = useNavigate();
  const [reportDetailOpen, setReportDetailOpen] = useState(false);

  if (!show) return null;

  const payload = buildEveningReview(userTier, csm, getTodayMistakes());

  const handleAction = () => {
    dismiss();
    if (payload.type === 'flashcard_only') {
      navigate('/flashcard');
    } else if (payload.type === 'blank' && payload.targetMistakeId) {
      navigate(`/blank/${payload.targetMistakeId}`);
    } else if (payload.type === 'boundary') {
      navigate('/push');
    } else {
      navigate('/flashcard');
    }
  };

  const handleDismiss = () => {
    setReportDetailOpen(false);
    dismiss();
  };

  return (
    <div className="modal-overlay z-[95]">
      <div className="modal-panel flex max-h-[88vh] flex-col overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-white/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <Moon className="h-5 w-5 text-macaron-deep-lavender" strokeWidth={2} />
            <div>
              <p className="text-xs font-bold text-macaron-deep-lavender">22:30 晚间复盘</p>
              <h3 className="text-sm font-extrabold text-ink">今日学习小结</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="rounded-full p-1 hover:bg-macaron-peach/30"
            aria-label="关闭"
          >
            <X className="h-5 w-5 text-ink-muted" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-macaron-lavender/25 to-white px-4 py-4">
          {dailyReport && (
            <DailyReportMessage
              payload={dailyReport}
              userTier={userTier}
              onClick={() => setReportDetailOpen(true)}
            />
          )}

          <div className="flex gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-macaron-lavender/60 ring-1 ring-white/80">
              <Moon className="h-4 w-4 text-macaron-deep-lavender" strokeWidth={2} />
            </span>
            <div className="flex-1 rounded-[18px] rounded-tl-md bg-macaron-sky/35 px-3.5 py-3 ring-1 ring-white/80">
              <p className="mb-1 text-sm font-extrabold text-ink">{payload.title}</p>
              <p className="text-sm font-medium leading-relaxed text-ink-muted">{payload.description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-white/80 bg-white/80 px-4 py-3 backdrop-blur-md">
          <button type="button" className="btn-primary w-full" onClick={handleAction}>
            {payload.type === 'flashcard_only' ? '去闪卡复习' : '开始复盘'}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="w-full py-1 text-xs font-medium text-ink-muted hover:text-ink-secondary"
          >
            稍后再说
          </button>
        </div>

        {reportDetailOpen && dailyReport && (
          <DailyReportDetail
            payload={dailyReport}
            userTier={userTier}
            onClose={() => setReportDetailOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
