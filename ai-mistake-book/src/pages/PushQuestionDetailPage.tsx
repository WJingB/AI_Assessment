import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { AlertTriangle, BookOpen, CheckCircle2, Compass, HelpCircle, Target } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import pushData from '@/mock/push-questions.json';
import { useAppStore } from '@/store/useAppStore';
import type { PushQuestion, PushQuestionType } from '@/types';

const typeMeta: Record<
  PushQuestionType,
  { label: string; icon: typeof Compass; color: string; hint: string }
> = {
  boundary: {
    label: '边界试探',
    icon: Compass,
    color: 'bg-macaron-sky/60 text-macaron-deep-sky ring-1 ring-white/60',
    hint: '本题位于你的能力边界附近。先独立作答，再对照思路检查是否遗漏关键判别步骤。',
  },
  variant_trap: {
    label: '变式陷阱',
    icon: AlertTriangle,
    color: 'bg-macaron-peach/60 text-macaron-deep-peach ring-1 ring-white/60',
    hint: '变式题常在你熟悉的套路里埋设陷阱。作答时重点检查：是否验证了前提条件与边界情况。',
  },
  probe: {
    label: '探针定级',
    icon: HelpCircle,
    color: 'bg-macaron-lavender/60 text-macaron-deep-lavender ring-1 ring-white/60',
    hint: '快速作答即可，系统将根据结果校准你的 CSM 冷启动状态。',
  },
  history: {
    label: '历史错题',
    icon: BookOpen,
    color: 'bg-macaron-lemon/60 text-[#B8962E] ring-1 ring-white/60',
    hint: '回顾原题与错因标签，建议配合闪卡或靶向填空巩固。',
  },
};

function findPushQuestion(id: string | undefined, list: PushQuestion[]): PushQuestion | undefined {
  if (!id) return undefined;
  return list.find((q) => q.id === id) ?? (pushData as PushQuestion[]).find((q) => q.id === id);
}

export function PushQuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const pushQuestions = useAppStore((s) => s.pushQuestions);
  const mistakes = useAppStore((s) => s.mistakes);
  const canBlank = useAppStore((s) => s.canUseBlank);

  const question = findPushQuestion(id, pushQuestions);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!question) {
    return (
      <PageShell>
        <PageHeader title="推题详情" backTo="/push" />
        <div className="app-enter py-12 text-center">
          <p className="text-sm font-medium text-ink-muted">题目不存在或已下线</p>
          <Link to="/push" className="btn-primary mt-4 inline-flex">
            返回推题列表
          </Link>
        </div>
      </PageShell>
    );
  }

  const meta = typeMeta[question.type];
  const Icon = meta.icon;
  const relatedMistake = mistakes.find((m) => m.kg_node_id === question.kg_node_id);
  const isCorrect = submitted && selected === question.correctOption;

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader title="推题详情" subtitle={question.subject} backTo="/push" />
      </div>

      <div className="app-enter app-card p-5">
        <span className={clsx('tag-pill', meta.color)}>
          <Icon className="mr-0.5 inline h-3 w-3" strokeWidth={2.5} />
          {meta.label}
        </span>
        <h2 className="mt-3 text-lg font-extrabold leading-snug text-ink">{question.title}</h2>
        <p className="mt-2 text-xs font-medium text-ink-muted">
          {question.kg_node_name} · 难度 {(question.difficulty * 100).toFixed(0)}%
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {question.error_cause_tags.map((tag) => (
            <span
              key={tag}
              className="tag-pill bg-macaron-pink/70 text-macaron-deep-pink ring-1 ring-white/60"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {question.options && question.options.length > 0 ? (
        <div className="app-enter app-card space-y-3 p-5">
          <p className="text-xs font-extrabold text-macaron-deep-lavender">选择答案</p>
          <div className="space-y-2">
            {question.options.map((opt, i) => (
              <button
                key={opt}
                type="button"
                disabled={submitted}
                onClick={() => setSelected(i)}
                className={clsx(
                  'option-tile',
                  submitted && i === question.correctOption
                    ? 'option-tile-active !bg-macaron-mint/60 !text-macaron-deep-mint'
                    : submitted && selected === i && i !== question.correctOption
                      ? 'bg-macaron-pink/50 text-macaron-deep-pink ring-macaron-pink'
                      : selected === i
                        ? 'option-tile-active'
                        : 'option-tile-idle'
                )}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            ))}
          </div>
          {!submitted ? (
            <button
              type="button"
              className="btn-primary w-full"
              disabled={selected === null}
              onClick={() => setSubmitted(true)}
            >
              提交答案
            </button>
          ) : (
            <div
              className={clsx(
                'alert-banner flex items-start gap-2',
                isCorrect ? 'alert-banner-success' : 'alert-banner-warn'
              )}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              <p>
                {isCorrect
                  ? '回答正确！该知识点掌握度将写入 CSM。'
                  : `再想想～正确选项是 ${String.fromCharCode(65 + (question.correctOption ?? 0))}。`}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="app-enter app-info-panel bg-macaron-sky/30 text-sm leading-relaxed text-ink-secondary">
          <p className="font-bold text-macaron-deep-sky">练习提示</p>
          <p className="mt-2">{meta.hint}</p>
          <ul className="mt-3 list-inside list-disc space-y-1 text-xs">
            <li>关联图谱节点：{question.kg_node_name}</li>
            <li>重点错因维度：{question.error_cause_tags.join('、')}</li>
            <li>建议用时：3～5 分钟独立思考后再核对</li>
          </ul>
        </div>
      )}

      {relatedMistake && (
        <div className="app-enter app-card p-4">
          <p className="text-xs font-extrabold text-ink-secondary">关联错题</p>
          <p className="mt-2 line-clamp-2 text-sm font-semibold text-ink">{relatedMistake.title}</p>
          <div className="mt-3 flex gap-2">
            <Link to={`/mistake/${relatedMistake.id}`} className="btn-secondary flex-1 text-center text-xs">
              查看错题
            </Link>
            {relatedMistake.distillation_status === 'completed' && canBlank(relatedMistake.id) && (
              <Link to={`/blank/${relatedMistake.id}`} className="btn-primary flex-1 text-center text-xs">
                靶向填空
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="app-enter flex gap-2 pb-2">
        <button type="button" className="btn-secondary flex-1" onClick={() => navigate('/push')}>
          返回列表
        </button>
        {question.type === 'probe' && (
          <Link to="/probe" className="btn-primary flex-1 text-center">
            <Target className="inline h-4 w-4" strokeWidth={2} />
            完整探针
          </Link>
        )}
      </div>
    </PageShell>
  );
}
