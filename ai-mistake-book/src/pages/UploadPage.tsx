import { useEffect, useRef, useState, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import clsx from 'clsx';
import { ArrowRight, Camera, CheckCircle2, ImagePlus, Loader2, PenLine, Upload } from 'lucide-react';
import { MathContent } from '@/components/MathContent';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';
import type { ErrorCauseTag, MistakeItem } from '@/types';
import { loadDemoEntryFile } from '@/utils/image';
import { isPeakHour } from '@/utils/time';

const ERROR_CAUSE_OPTIONS: ErrorCauseTag[] = ['概念模糊', '运算失误', '逻辑断层', '其他'];

gsap.registerPlugin(useGSAP);

function ImagePicker({
  label,
  hint,
  optional,
  preview,
  onPick,
  inputRef,
  accent = 'primary',
}: {
  label: string;
  hint: string;
  optional?: boolean;
  preview: string | null;
  onPick: (file: File) => void;
  inputRef: RefObject<HTMLInputElement>;
  accent?: 'primary' | 'mint';
}) {
  const ring =
    accent === 'mint'
      ? 'ring-macaron-mint/80 hover:bg-macaron-mint/25'
      : 'ring-macaron-peach/80 hover:bg-macaron-peach/25';
  const icon = accent === 'mint' ? 'text-macaron-deep-mint' : 'text-macaron-deep-peach';

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">{label}</p>
        {optional ? (
          <span className="text-[10px] font-medium text-ink-faint">选填</span>
        ) : (
          <span className="text-[10px] font-medium text-macaron-deep-peach">必填</span>
        )}
      </div>
      <p className="mb-3 text-xs font-medium text-ink-muted">{hint}</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = '';
        }}
      />
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        className={`cute-interactive cursor-pointer rounded-[18px] bg-white/60 p-6 text-center ring-1 ring-dashed transition-all duration-300 ease-fluid ${ring} active:scale-[0.99]`}
        data-base-bg="rgba(255, 255, 255, 0.6)"
        data-hover-bg={accent === 'mint' ? 'rgba(212, 245, 233, 0.45)' : 'rgba(255, 232, 214, 0.45)'}
      >
        {preview ? (
          <img src={preview} alt="" className="mx-auto max-h-36 rounded-2xl object-contain" />
        ) : (
          <>
            <ImagePlus className={`mx-auto mb-2 h-10 w-10 ${icon}`} strokeWidth={1.5} />
            <p className="text-sm font-semibold text-ink-secondary">点击拍照或从相册选择</p>
          </>
        )}
      </div>
    </div>
  );
}

function ParseSuccessPanel({
  mistake,
  message,
  onViewDetail,
}: {
  mistake: MistakeItem;
  message: string;
  onViewDetail: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !panelRef.current) return;
      gsap.from(panelRef.current, {
        y: 24,
        opacity: 0,
        scale: 0.96,
        duration: 0.65,
        ease: 'back.out(1.6)',
      });
    },
    { scope: panelRef }
  );

  return (
    <div ref={panelRef} className="app-card space-y-4 border border-macaron-mint/50 p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-macaron-mint/60 ring-1 ring-white/70">
          <CheckCircle2 className="h-6 w-6 text-macaron-deep-mint" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-extrabold text-macaron-deep-mint">解析录入完成</p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-ink-muted">{message}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[18px] bg-white/70 ring-1 ring-white/80">
        {mistake.imageUrl && (
          <img src={mistake.imageUrl} alt="" className="max-h-32 w-full object-contain" />
        )}
        <div className="space-y-2 p-3">
          <h3 className="line-clamp-2 text-sm font-bold text-ink">
            <MathContent text={mistake.title} />
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {mistake.knowledgePoints.slice(0, 4).map((kp) => (
              <span
                key={kp}
                className="tag-pill bg-macaron-sky/60 text-macaron-deep-sky ring-1 ring-white/60"
              >
                {kp}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button type="button" className="btn-primary w-full" onClick={onViewDetail}>
        查看错题详情
        <ArrowRight className="h-4 w-4" strokeWidth={2} />
      </button>
      <p className="text-center text-[10px] font-medium text-ink-faint">即将自动跳转至详情页…</p>
    </div>
  );
}

export function UploadPage() {
  const questionInputRef = useRef<HTMLInputElement>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);
  const [questionPreview, setQuestionPreview] = useState<string | null>(null);
  const [answerPreview, setAnswerPreview] = useState<string | null>(null);
  const [questionFile, setQuestionFile] = useState<File | null>(null);
  const [answerFile, setAnswerFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [parsedMistake, setParsedMistake] = useState<MistakeItem | null>(null);
  const [errorCauseTags, setErrorCauseTags] = useState<ErrorCauseTag[]>([]);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const upload = useAppStore((s) => s.uploadMistake);
  const notebooks = useAppStore((s) => s.notebooks);
  const userProfile = useAppStore((s) => s.userProfile);
  const isLoading = useAppStore((s) => s.isLoading);
  const navigate = useNavigate();

  const defaultNotebookId =
    notebooks.find((n) => n.name === userProfile.subject)?.id ?? notebooks[0]?.id ?? '';
  const [notebookId, setNotebookId] = useState(defaultNotebookId);

  useEffect(() => {
    if (!notebookId && notebooks[0]) {
      setNotebookId(notebooks[0].id);
    }
  }, [notebooks, notebookId]);

  useEffect(() => {
    return () => {
      if (questionPreview) URL.revokeObjectURL(questionPreview);
      if (answerPreview) URL.revokeObjectURL(answerPreview);
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, [questionPreview, answerPreview]);

  const goToDetail = (id: string) => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    navigate(`/mistake/${id}`);
  };

  const setQuestion = (file: File) => {
    if (questionPreview) URL.revokeObjectURL(questionPreview);
    setQuestionFile(file);
    setQuestionPreview(URL.createObjectURL(file));
    setMessage(null);
  };

  const setAnswer = (file: File) => {
    if (answerPreview) URL.revokeObjectURL(answerPreview);
    setAnswerFile(file);
    setAnswerPreview(URL.createObjectURL(file));
    setMessage(null);
  };

  const clearAnswer = () => {
    if (answerPreview) URL.revokeObjectURL(answerPreview);
    setAnswerFile(null);
    setAnswerPreview(null);
  };

  const toggleErrorCause = (tag: ErrorCauseTag) => {
    setErrorCauseTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= 2) return prev;
      return [...prev, tag];
    });
    setMessage(null);
  };

  const handleSubmit = async () => {
    if (!questionFile || !notebookId) return;
    setMessage(null);
    setParsedMistake(null);
    try {
      const result = await upload({
        questionFile,
        answerFile: answerFile ?? undefined,
        notebookId,
        errorCauseTags: errorCauseTags.length ? errorCauseTags : undefined,
      });
      if (result) {
        const hasAnswer = !!result.userAnswerImageUrl;
        const successMessage =
          result.distillation_status === 'pending'
            ? '高峰降级：已缓存，深度解析将异步完成'
            : hasAnswer
              ? '已结合你的作答进行错因比对，可查看完整解析'
              : '已生成知识点标签与靶向挖空，可查看完整解析';
        setMessage(successMessage);
        setParsedMistake(result);
        redirectTimerRef.current = setTimeout(() => goToDetail(result.id), 2200);
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : '大模型解析失败，请稍后重试';
      setMessage(text);
    }
  };

  const loadDemo = async () => {
    const file = await loadDemoEntryFile();
    setQuestion(file);
  };

  return (
    <PageShell>
      <header className="app-enter">
        <span className="app-section-tag bg-macaron-sky/70 text-macaron-deep-sky">OCR 录入</span>
        <h2 className="mt-3 flex items-center gap-2 text-xl font-extrabold tracking-tight text-ink">
          <Camera className="h-5 w-5 text-macaron-deep-peach" strokeWidth={2} />
          多模态 OCR 录入
        </h2>
        <p className="mt-2 text-xs font-medium leading-relaxed text-ink-muted">
          上传题目原图；可额外拍照上传你的正确答案或作答过程，便于 AI 比对错因
        </p>
      </header>

      {parsedMistake && message && (
        <ParseSuccessPanel
          mistake={parsedMistake}
          message={message}
          onViewDetail={() => goToDetail(parsedMistake.id)}
        />
      )}

      <div className={`app-enter app-card space-y-6 p-5 ${parsedMistake ? 'hidden' : ''}`}>
        <label className="block">
          <span className="text-xs font-semibold text-ink-secondary">归入错题本</span>
          <select value={notebookId} onChange={(e) => setNotebookId(e.target.value)} className="input-field mt-2">
            {notebooks.map((nb) => (
              <option key={nb.id} value={nb.id}>
                {nb.name}
              </option>
            ))}
          </select>
          <p className="mt-2 text-[10px] font-medium text-ink-faint">手动选择科目分类，可在「我的错题本」中管理</p>
        </label>

        <ImagePicker
          label="题目原图"
          hint="拍摄或选择完整错题题干"
          preview={questionPreview}
          onPick={setQuestion}
          inputRef={questionInputRef}
        />

        <ImagePicker
          label="我的正确答案 / 作答"
          hint="拍照上传手写答案或订正后的解题过程，提升错因归纳准确度"
          optional
          preview={answerPreview}
          onPick={setAnswer}
          inputRef={answerInputRef}
          accent="mint"
        />

        {answerPreview && (
          <button
            type="button"
            onClick={clearAnswer}
            className="text-xs font-medium text-ink-muted hover:text-macaron-deep-pink"
          >
            移除作答图片
          </button>
        )}

        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">错题原因</p>
            <span className="text-[10px] font-medium text-ink-faint">选填</span>
          </div>
          <p className="mb-3 text-xs font-medium text-ink-muted">
            若你已清楚错因，可提前选择（最多 2 项）；留空则由 AI 自动归纳
          </p>
          <div className="grid grid-cols-2 gap-2">
            {ERROR_CAUSE_OPTIONS.map((tag) => {
              const active = errorCauseTags.includes(tag);
              const disabled = !active && errorCauseTags.length >= 2;
              return (
                <button
                  key={tag}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleErrorCause(tag)}
                  className={clsx(
                    'option-tile text-center text-sm',
                    active ? 'option-tile-active' : 'option-tile-idle',
                    disabled && 'cursor-not-allowed opacity-45'
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          {errorCauseTags.length > 0 && (
            <p className="mt-2 text-[10px] font-medium text-macaron-deep-lavender">
              已选：{errorCauseTags.join('、')}（解析后将优先采用）
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="btn-primary w-full"
            disabled={isLoading || !questionFile || !notebookId}
            onClick={() => void handleSubmit()}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                解析中…
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" strokeWidth={2} />
                开始解析录入
              </>
            )}
          </button>

          {!questionFile && (
            <button type="button" className="btn-secondary w-full text-xs" onClick={() => void loadDemo()}>
              使用演示题目图片
            </button>
          )}
        </div>

        {questionFile && answerFile && (
          <p className="alert-banner alert-banner-success flex items-start gap-1.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
            已选择题目图 + 作答图，将一并提交解析
          </p>
        )}

        {message && !parsedMistake && (
          <p className="alert-banner alert-banner-warn">{message}</p>
        )}

        {isPeakHour() && (
          <p className="alert-banner alert-banner-warn flex items-center gap-1">
            <PenLine className="h-3.5 w-3.5" strokeWidth={2} />
            高峰时段：端侧轻量缓存，深度解析异步调度
          </p>
        )}
      </div>
    </PageShell>
  );
}
