import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import clsx from 'clsx';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import pushData from '@/mock/push-questions.json';
import type { PushQuestion } from '@/types';
import { useAppStore } from '@/store/useAppStore';

const probes = (pushData as PushQuestion[]).filter((q) => q.type === 'probe');

export function ProbePage() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const completeProbe = useAppStore((s) => s.completeProbe);
  const navigate = useNavigate();

  const current = probes[index];

  const handleNext = () => {
    if (selected === current.correctOption) {
      setScore((s) => s + 1);
    }
    if (index < probes.length - 1) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      setDone(true);
      completeProbe();
    }
  };

  if (done) {
    return (
      <PageShell>
        <PageHeader title="探针测试题" backTo="/push" />
        <div className="app-enter app-empty-state">
          <CheckCircle className="mx-auto mb-4 h-14 w-14 text-macaron-deep-mint" strokeWidth={2} />
          <h2 className="text-xl font-extrabold text-ink">探针定级完成</h2>
          <p className="mt-2 text-sm font-medium text-ink-muted">
            正确 {score} / {probes.length}，CSM 已初始化各错因维度掌握度
          </p>
          <p className="mt-2 text-xs font-semibold text-macaron-deep-lavender">
            cold_start_status → graduated
          </p>
          <button type="button" className="btn-primary mt-6 w-full" onClick={() => navigate('/push')}>
            查看自适应推题
          </button>
        </div>
      </PageShell>
    );
  }

  if (!current?.options) {
    return (
      <PageShell>
        <PageHeader title="探针测试题" backTo="/push" />
        <div className="app-enter py-12 text-center text-sm font-medium text-ink-muted">暂无探针题目</div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader
          title="探针测试题"
          subtitle="冷启动定级"
          backTo="/push"
          trailing={
            <span className="rounded-full bg-macaron-lavender/60 px-2.5 py-1 text-xs font-bold text-macaron-deep-lavender ring-1 ring-white/70">
              {index + 1} / {probes.length}
            </span>
          }
        />
      </div>

      <div className="app-enter app-card p-5">
        <span className="tag-pill bg-macaron-lavender/60 text-macaron-deep-lavender ring-1 ring-white/60">
          冷启动定级
        </span>
        <h3 className="mb-4 mt-3 font-bold text-ink">{current.title}</h3>
        <div className="space-y-2">
          {current.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              onClick={() => setSelected(i)}
              className={clsx(
                'option-tile',
                selected === i ? 'option-tile-active' : 'option-tile-idle'
              )}
            >
              {String.fromCharCode(65 + i)}. {opt}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="app-enter btn-primary w-full"
        disabled={selected === null}
        onClick={handleNext}
      >
        {index < probes.length - 1 ? '下一题' : '完成定级'}
      </button>
    </PageShell>
  );
}
