import type { ErrorCauseTag } from '@/types';
import { useState } from 'react';
import clsx from 'clsx';
import { AlertCircle } from 'lucide-react';

const OPTIONS: ErrorCauseTag[] = ['概念模糊', '运算失误', '逻辑断层', '其他'];

interface Props {
  currentTags: ErrorCauseTag[];
  onConfirm: (tag: ErrorCauseTag) => void;
  onCancel: () => void;
}

export function ErrorTagCorrection({ currentTags, onConfirm, onCancel }: Props) {
  const [selected, setSelected] = useState<ErrorCauseTag | null>(null);

  return (
    <div className="modal-overlay items-end sm:items-center">
      <div className="modal-panel animate-flip-in max-h-none">
        <div className="mb-3 flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-macaron-deep-peach" strokeWidth={2} />
          <h4 className="font-bold text-ink">错因纠偏</h4>
        </div>
        <p className="mb-3 text-sm font-medium text-ink-muted">
          当前 AI 归因：
          <span className="font-semibold text-macaron-deep-peach">{currentTags.join('、')}</span>
          ，请选择更准确的错因：
        </p>
        <div className="mb-4 grid grid-cols-2 gap-2">
          {OPTIONS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelected(tag)}
              className={clsx(
                'option-tile text-center',
                selected === tag ? 'option-tile-active' : 'option-tile-idle'
              )}
            >
              {tag}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary flex-1" onClick={onCancel}>
            取消
          </button>
          <button
            type="button"
            className="btn-primary flex-1"
            disabled={!selected}
            onClick={() => selected && onConfirm(selected)}
          >
            确认修正
          </button>
        </div>
      </div>
    </div>
  );
}
