import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, RotateCcw, Send } from 'lucide-react';
import { ErrorTagCorrection } from '@/components/ErrorTagCorrection';
import { BlankExerciseContent } from '@/components/BlankExerciseContent';
import { MathContent } from '@/components/MathContent';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import type { ErrorCauseTag } from '@/types';

export function BlankPracticePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mistake = useAppStore((s) => s.mistakes.find((m) => m.id === id));
  const canBlank = useAppStore((s) => s.canUseBlank);
  const openUpgrade = useAppStore((s) => s.openUpgrade);
  const submitBlank = useAppStore((s) => s.submitBlankPractice);
  const correctTag = useAppStore((s) => s.correctErrorTag);
  const userTier = useAppStore((s) => s.userTier);

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const [showCorrection, setShowCorrection] = useState(false);

  if (!mistake?.blankExercise) {
    return (
      <PageShell>
        <PageHeader title="靶向填空" backTo={id ? `/mistake/${id}` : '/mistakes'} />
        <div className="app-enter py-12 text-center">
          <p className="text-sm font-medium text-ink-muted">暂无靶向挖空数据</p>
        </div>
      </PageShell>
    );
  }

  if (!canBlank(mistake.id)) {
    return (
      <PageShell>
        <PageHeader title="靶向填空" backTo={`/mistake/${mistake.id}`} />
        <div className="app-enter app-empty-state">
          <p className="mb-4 text-sm font-medium text-ink-muted">
            {userTier === 'free'
              ? '免费用户仅当日首道错题可体验 1 次靶向填空'
              : '该错题尚未完成深度解析'}
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => openUpgrade('升级解锁全部错题的靶向填空式复练，完整回写 CSM 掌握度～')}
          >
            查看升级方案
          </button>
        </div>
      </PageShell>
    );
  }

  const exercise = mistake.blankExercise;
  const blankSteps = exercise.steps.filter((s) => s.isBlank);

  const handleSubmit = () => {
    let correct = 0;
    blankSteps.forEach((step) => {
      const user = (answers[step.index] ?? '').trim();
      const norm = (s: string) => s.replace(/\s/g, '').toLowerCase();
      if (norm(user) === norm(step.answer)) correct += 1;
    });
    const total = blankSteps.length;
    const rate = total > 0 ? correct / total : 0;
    setResult({ correct, total });
    setSubmitted(true);
    submitBlank(mistake.id, rate);
  };

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader title="靶向填空" subtitle="在关键步骤填空巩固" backTo={`/mistake/${mistake.id}`} />
      </div>

      <div className="app-enter app-card p-4">
        <h2 className="font-extrabold text-ink">
          <MathContent text={mistake.title} block />
        </h2>
        <div className="mt-2 flex flex-wrap gap-1">
          {exercise.error_cause_tags.map((t) => (
            <span
              key={t}
              className="tag-pill bg-macaron-pink/70 text-macaron-deep-pink ring-1 ring-white/60"
            >
              AI 错因：{t}
            </span>
          ))}
        </div>
      </div>

      <div className="app-enter app-card space-y-4 p-4">
        <p className="text-xs font-bold text-macaron-deep-peach">在 [填空区] 填入关键逻辑节点</p>
        <BlankExerciseContent
          steps={exercise.steps}
          answers={answers}
          submitted={submitted}
          onAnswerChange={(index, value) => setAnswers((a) => ({ ...a, [index]: value }))}
        />
      </div>

      {!submitted ? (
        <div className="app-enter flex gap-2">
          <button type="button" className="btn-secondary flex-1" onClick={() => setShowCorrection(true)}>
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
            错因有误
          </button>
          <button type="button" className="btn-primary flex-1" onClick={handleSubmit}>
            <Send className="h-4 w-4" strokeWidth={2} />
            提交验证
          </button>
        </div>
      ) : (
        <div className="app-enter app-empty-state">
          <CheckCircle className="mx-auto mb-2 h-10 w-10 text-macaron-deep-mint" strokeWidth={2} />
          <p className="font-extrabold text-ink">
            正确 {result?.correct} / {result?.total}
          </p>
          <p className="mt-1 text-xs font-medium text-ink-muted">掌握度已回写 CSM</p>
          <button
            type="button"
            className="btn-primary mt-4 w-full"
            onClick={() => navigate(`/mistake/${mistake.id}`)}
          >
            返回错题详情
          </button>
        </div>
      )}

      {showCorrection && (
        <ErrorTagCorrection
          currentTags={mistake.error_cause_tags}
          onConfirm={(tag: ErrorCauseTag) => {
            correctTag(mistake.id, tag);
            setShowCorrection(false);
          }}
          onCancel={() => setShowCorrection(false)}
        />
      )}
    </PageShell>
  );
}
