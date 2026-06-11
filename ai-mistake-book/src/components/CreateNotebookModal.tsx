import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SUBJECT_OPTIONS } from '@/constants/userProfile';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function CreateNotebookModal({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setError('');
    }
  }, [open]);

  if (!open) return null;

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('请输入错题本名称');
      return;
    }
    onCreate(trimmed);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-panel animate-flip-in">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full p-1 hover:bg-macaron-peach/30"
          aria-label="关闭"
        >
          <X className="h-5 w-5 text-ink-muted" strokeWidth={2} />
        </button>

        <h3 className="mb-1 pr-8 text-lg font-extrabold text-ink">新建错题本</h3>
        <p className="mb-4 text-xs font-medium text-ink-muted">按科目或自定义名称创建分类目录</p>

        <label className="block">
          <span className="text-xs font-semibold text-ink-secondary">错题本名称</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="如：数学、高三物理"
            className="input-field mt-2"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUBJECT_OPTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setName(s)}
              className="rounded-full bg-macaron-sky/50 px-2.5 py-1 text-xs font-semibold text-macaron-deep-sky ring-1 ring-white/70 transition hover:bg-macaron-peach/50 hover:text-macaron-deep-peach"
            >
              {s}
            </button>
          ))}
        </div>

        {error && <p className="mt-2 text-xs font-medium text-macaron-deep-pink">{error}</p>}

        <div className="mt-5 flex gap-2">
          <button type="button" className="btn-secondary flex-1" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn-primary flex-1" onClick={handleCreate}>
            创建
          </button>
        </div>
      </div>
    </div>
  );
}
