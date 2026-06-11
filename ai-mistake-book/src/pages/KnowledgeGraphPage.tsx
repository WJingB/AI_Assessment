import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch } from 'lucide-react';
import clsx from 'clsx';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import {
  buildKnowledgeGraph,
  masteryColor,
  type KgGraphNode,
} from '@/utils/knowledgeGraph';

const SVG_W = 100;
const SVG_H = 88;

function edgePath(from: KgGraphNode, to: KgGraphNode): string {
  const x1 = (from.x / 100) * SVG_W;
  const y1 = (from.y / 100) * SVG_H;
  const x2 = (to.x / 100) * SVG_W;
  const y2 = (to.y / 100) * SVG_H;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 4;
  return `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
}

export function KnowledgeGraphPage() {
  const csm = useAppStore((s) => s.csm);
  const mistakes = useAppStore((s) => s.mistakes);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { nodes, edges } = useMemo(
    () => buildKnowledgeGraph(csm.kgMasteries, mistakes),
    [csm.kgMasteries, mistakes]
  );

  const selected = nodes.find((n) => n.id === selectedId);
  const relatedMistakes = mistakes.filter((m) => m.kg_node_id === selectedId);

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader title="知识图谱" subtitle="CSM 掌握度与节点关联可视化" backTo="/profile" />
      </div>

      <div className="app-enter app-card overflow-hidden p-3">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="h-auto min-h-[220px] w-full rounded-[18px] bg-gradient-to-b from-macaron-sky/35 to-white"
          role="img"
          aria-label="知识图谱"
        >
          <defs>
            <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#B99AFF" />
            </marker>
          </defs>

          {edges.map((e) => {
            const from = nodes.find((n) => n.id === e.from);
            const to = nodes.find((n) => n.id === e.to);
            if (!from || !to) return null;
            return (
              <g key={`${e.from}-${e.to}`}>
                <path
                  d={edgePath(from, to)}
                  fill="none"
                  stroke="#D4C4FF"
                  strokeWidth="0.6"
                  markerEnd="url(#arrow)"
                />
              </g>
            );
          })}

          {nodes.map((node) => {
            const cx = (node.x / 100) * SVG_W;
            const cy = (node.y / 100) * SVG_H;
            const r = 5 + Math.min(node.mistakeCount, 3) * 0.8;
            const fill = masteryColor(node.mastery);
            const active = selectedId === node.id;
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(ev) => ev.key === 'Enter' && setSelectedId(node.id)}
                role="button"
                tabIndex={0}
              >
                {active && (
                  <circle cx={cx} cy={cy} r={r + 2.5} fill="none" stroke="#FF8560" strokeWidth="0.8" />
                )}
                <circle cx={cx} cy={cy} r={r} fill={fill} stroke="#fff" strokeWidth="0.5" />
                <text
                  x={cx}
                  y={cy + r + 4}
                  textAnchor="middle"
                  fontSize="3.2"
                  fill="#57534E"
                  fontWeight="600"
                >
                  {node.name.length > 6 ? `${node.name.slice(0, 5)}…` : node.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-3 flex flex-wrap justify-center gap-3 text-[10px] font-medium text-ink-muted">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            掌握 ≥70%
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            50%–70%
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            &lt;50%
          </span>
          <span className="flex items-center gap-1">
            <GitBranch className="h-3 w-3" strokeWidth={2} />
            箭头为前置/后继
          </span>
        </div>
      </div>

      {selected ? (
        <div className="app-enter app-card p-4">
          <h3 className="font-bold text-ink">{selected.name}</h3>
          <p className="mt-0.5 font-mono text-xs text-ink-muted">{selected.id}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="app-stat-tile !py-2.5" style={{ backgroundColor: 'rgba(212, 238, 255, 0.5)' }}>
              <p className="text-xs font-medium text-ink-muted">掌握度</p>
              <p className="font-extrabold" style={{ color: masteryColor(selected.mastery) }}>
                {(selected.mastery * 100).toFixed(0)}%
              </p>
            </div>
            <div className="app-stat-tile !py-2.5" style={{ backgroundColor: 'rgba(255, 232, 214, 0.5)' }}>
              <p className="text-xs font-medium text-ink-muted">关联错题</p>
              <p className="font-extrabold text-ink">{selected.mistakeCount} 道</p>
            </div>
          </div>
          {relatedMistakes.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {relatedMistakes.slice(0, 3).map((m) => (
                <li key={m.id}>
                  <Link
                    to={`/mistake/${m.id}`}
                    className="line-clamp-1 text-xs font-semibold text-macaron-deep-peach hover:underline"
                  >
                    {m.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <p className="app-enter py-2 text-center text-xs font-medium text-ink-muted">点击节点查看掌握详情</p>
      )}

      <div className="app-enter app-card p-4">
        <h3 className="mb-2 text-sm font-extrabold text-ink">节点列表</h3>
        <div className="space-y-2">
          {nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedId(n.id)}
              className={clsx(
                'cute-interactive flex w-full items-center justify-between rounded-[18px] p-2.5 text-left text-sm transition-all duration-300',
                selectedId === n.id
                  ? 'bg-macaron-peach/50 ring-1 ring-macaron-peach shadow-soft'
                  : 'bg-white/60 ring-1 ring-white/80 hover:bg-macaron-sky/25'
              )}
              data-base-bg={selectedId === n.id ? 'rgba(255, 232, 214, 0.5)' : 'rgba(255, 255, 255, 0.6)'}
              data-hover-bg="rgba(212, 238, 255, 0.35)"
            >
              <span className="font-semibold text-ink">{n.name}</span>
              <span className="font-bold tabular-nums" style={{ color: masteryColor(n.mastery) }}>
                {(n.mastery * 100).toFixed(0)}%
              </span>
            </button>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
