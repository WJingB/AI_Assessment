import { Link, useParams } from 'react-router-dom';
import { Lock, Sparkles } from 'lucide-react';
import { MathContent } from '@/components/MathContent';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/time';

export function MistakeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const mistake = useAppStore((s) => s.mistakes.find((m) => m.id === id));
  const notebooks = useAppStore((s) => s.notebooks);
  const setMistakeNotebook = useAppStore((s) => s.setMistakeNotebook);
  const userTier = useAppStore((s) => s.userTier);
  const canBlank = useAppStore((s) => s.canUseBlank);
  const openUpgrade = useAppStore((s) => s.openUpgrade);

  const backTo = mistake?.notebookId ? `/mistakes/notebook/${mistake.notebookId}` : '/mistakes';

  if (!mistake) {
    return (
      <PageShell>
        <PageHeader title="错题详情" backTo={backTo} />
        <div className="app-enter py-12 text-center">
          <p className="text-sm font-medium text-ink-muted">错题不存在</p>
        </div>
      </PageShell>
    );
  }

  const tryBlank = () => {
    if (!canBlank(mistake.id)) {
      openUpgrade('免费用户仅当日首道错题可体验 1 次基础靶向填空，升级解锁全部错题挖空练习～');
    }
  };

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader
          title="错题详情"
          subtitle={`${mistake.subject} · ${formatDate(mistake.createdAt)}`}
          backTo={backTo}
        />
      </div>

      <div className="app-enter app-card p-4">
        <label className="block">
          <span className="text-xs font-semibold text-ink-secondary">所属错题本</span>
          <select
            value={mistake.notebookId ?? ''}
            onChange={(e) => setMistakeNotebook(mistake.id, e.target.value)}
            className="input-field mt-2"
          >
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>
                {nb.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="app-enter flex flex-col gap-3">
        <div className="overflow-hidden rounded-[18px] bg-macaron-sky/25 ring-1 ring-white/80">
          <p className="bg-white/70 px-2 py-1 text-[10px] font-bold text-ink-muted">题目原图</p>
          <img src={mistake.imageUrl} alt="错题原图" className="max-h-64 w-full object-contain" />
        </div>
        {mistake.userAnswerImageUrl && (
          <div className="overflow-hidden rounded-[18px] bg-macaron-mint/25 ring-1 ring-white/80">
            <p className="bg-macaron-mint/40 px-2 py-1 text-[10px] font-bold text-macaron-deep-mint">
              我的正确答案
            </p>
            <img src={mistake.userAnswerImageUrl} alt="正确答案" className="max-h-64 w-full object-contain" />
          </div>
        )}
      </div>

      <div className="app-enter app-card p-4">
        <h2 className="text-lg font-extrabold text-ink">
          <MathContent text={mistake.title} block />
        </h2>
        <p className="mt-1 text-sm font-medium text-ink-muted">
          {mistake.subject} · {formatDate(mistake.createdAt)}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {mistake.knowledgePoints.map((kp) => (
            <span
              key={kp}
              className="tag-pill bg-macaron-sky/60 text-macaron-deep-sky ring-1 ring-white/60"
            >
              {kp}
            </span>
          ))}
        </div>
        <div className="app-info-panel mt-3 bg-macaron-lavender/35 text-sm">
          <span className="font-bold text-macaron-deep-lavender">核心考点：</span>
          <MathContent text={mistake.coreHint} className="text-ink" />
        </div>
        <p className="mt-2 text-xs font-medium text-ink-muted">
          图谱节点 {mistake.kg_node_id} · 置信度 {(mistake.tag_confidence * 100).toFixed(0)}% · 来源{' '}
          {mistake.tag_source}
        </p>
      </div>

      <div
        className="app-enter app-card border border-dashed border-macaron-lavender/60 p-4"
        style={{ backgroundColor: 'rgba(232, 222, 255, 0.25)' }}
      >
        <div className="mb-2 flex items-center gap-2">
          <Lock className="h-5 w-5 text-macaron-deep-lavender" strokeWidth={2} />
          <h3 className="font-bold text-macaron-deep-lavender">启发式 AI 伴学</h3>
          <span className="rounded-md bg-macaron-lavender/70 px-1.5 py-0.5 text-[10px] font-bold text-macaron-deep-lavender">
            拓展
          </span>
        </div>
        <p className="text-xs leading-relaxed text-ink-secondary">
          {userTier === 'paid'
            ? '多轮启发式追问引导即将上线，敬请期待～'
            : '升级解锁 AI 伴学：针对重难点错题进行启发式追问，替代直接看解析。'}
        </p>
        {userTier === 'free' && (
          <button
            type="button"
            className="btn-primary mt-3 w-full text-xs"
            onClick={() =>
              openUpgrade('启发式智能问答为付费拓展能力，升级后即可在上线后优先体验～')
            }
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
            升级解锁 AI 伴学
          </button>
        )}
      </div>

      <div className="app-enter app-card p-4">
        <h3 className="mb-3 text-sm font-extrabold text-ink">标准解题步骤</h3>
        <ol className="flex flex-col gap-3">
          {mistake.solutionSteps.map((step, i) => (
            <li
              key={i}
              className="rounded-[16px] bg-gradient-to-br from-macaron-cream/50 to-white/80 px-4 py-3 ring-1 ring-white/70"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-macaron-peach/80 text-xs font-extrabold text-macaron-deep-peach">
                  {i + 1}
                </span>
                <span className="text-xs font-semibold text-ink-muted">步骤 {i + 1}</span>
              </div>
              <div className="space-y-2 pl-8 text-sm text-ink-secondary">
                {step.split('\n').filter((line) => line.trim()).map((line, j) => (
                  <div key={j} className="leading-relaxed">
                    <MathContent text={line} block />
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="app-enter flex gap-2 pb-2 pt-1">
        <Link to={`/flashcard?focus=${mistake.id}`} className="btn-primary flex-1 text-center">
          闪卡复习
        </Link>
        {mistake.distillation_status === 'completed' ? (
          canBlank(mistake.id) ? (
            <Link to={`/blank/${mistake.id}`} className="btn-secondary flex-1 text-center">
              靶向填空
            </Link>
          ) : (
            <button type="button" className="btn-secondary flex-1 opacity-70" onClick={tryBlank}>
              靶向填空（受限）
            </button>
          )
        ) : (
          <span className="btn-secondary pointer-events-none flex-1 text-center opacity-50">待解析</span>
        )}
      </div>
    </PageShell>
  );
}
