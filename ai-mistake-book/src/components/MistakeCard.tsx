import { type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import type { MistakeItem } from '@/types';
import { formatDate } from '@/utils/time';
import { isOperationEnabled } from '@/utils/platformConfig';
import clsx from 'clsx';

const statusMap = {
  pending: { label: '待解析', color: 'bg-macaron-lemon/70 text-[#B8962E] ring-1 ring-white/60' },
  completed: { label: '已解析', color: 'bg-macaron-mint/70 text-macaron-deep-mint ring-1 ring-white/60' },
  failed: { label: '解析失败', color: 'bg-macaron-pink/80 text-macaron-deep-pink ring-1 ring-white/60' },
};

interface Props {
  mistake: MistakeItem;
  onDelete?: (id: string) => void;
}

export function MistakeCard({ mistake, onDelete }: Props) {
  const navigate = useNavigate();
  const st = statusMap[mistake.distillation_status];

  const handleDelete = (e: MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`确定删除「${mistake.title}」吗？删除后无法恢复。`)) {
      onDelete?.(mistake.id);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/mistake/${mistake.id}`)}
      onKeyDown={(e) => e.key === 'Enter' && navigate(`/mistake/${mistake.id}`)}
      className="card-cute cute-interactive group relative cursor-pointer overflow-hidden active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-macaron-peach"
      data-base-bg="rgba(255, 255, 255, 0.85)"
      data-hover-bg="#FFF5F0"
    >
      <div className="flex gap-4 p-4 pr-11">
        <img
          src={mistake.imageUrl}
          alt="错题缩略图"
          className="h-14 w-20 shrink-0 rounded-2xl bg-macaron-sky/30 object-contain ring-1 ring-white/80"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate pr-1 text-sm font-semibold text-ink">{mistake.title}</h3>
          <p className="mt-1 text-xs font-medium text-ink-muted">
            {mistake.subject} · {mistake.kg_node_name}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <span className={clsx('tag-pill', st.color)}>{st.label}</span>
            {mistake.error_cause_tags.map((t) => (
              <span
                key={t}
                className="tag-pill bg-macaron-pink/70 text-macaron-deep-pink ring-1 ring-white/60"
              >
                {t}
              </span>
            ))}
            {mistake.tag_source === 'user_corrected' && (
              <span className="tag-pill bg-macaron-sky/50 text-macaron-deep-sky ring-1 ring-white/60">
                已纠偏
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-[10px] tabular-nums text-ink-faint">
            掌握度 {(mistake.mastery_level * 100).toFixed(0)}% · {formatDate(mistake.createdAt)}
          </p>
        </div>
      </div>

      {onDelete && isOperationEnabled('deleteMistake') && (
        <button
          type="button"
          onClick={handleDelete}
          className="absolute right-3 top-3 rounded-xl p-2 text-ink-faint transition-all duration-300 ease-fluid hover:bg-macaron-pink/40 hover:text-macaron-deep-pink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-macaron-pink active:scale-95"
          aria-label="删除错题"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
