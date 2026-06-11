import { useMemo } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { MistakeCard } from '@/components/MistakeCard';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import { useAppStore } from '@/store/useAppStore';

export function MistakeNotebookPage() {
  const { notebookId } = useParams<{ notebookId: string }>();
  const notebooks = useAppStore((s) => s.notebooks);
  const mistakes = useAppStore((s) => s.mistakes);
  const complete = useAppStore((s) => s.completeDistillation);
  const deleteMistake = useAppStore((s) => s.deleteMistake);
  const deleteNotebook = useAppStore((s) => s.deleteNotebook);
  const navigate = useNavigate();

  const notebook = notebooks.find((n) => n.id === notebookId);

  const notebookMistakes = useMemo(
    () =>
      mistakes
        .filter((m) => m.notebookId === notebookId)
        .sort((a, b) => b.createdAt - a.createdAt),
    [mistakes, notebookId]
  );

  const pending = notebookMistakes.filter((m) => m.distillation_status === 'pending');

  if (!notebook) {
    return <Navigate to="/mistakes" replace />;
  }

  const handleDeleteNotebook = () => {
    const msg =
      notebookMistakes.length > 0
        ? `确定删除「${notebook.name}」吗？其中的 ${notebookMistakes.length} 道错题将一并删除。`
        : `确定删除「${notebook.name}」吗？`;
    if (!window.confirm(msg)) return;
    const ok = deleteNotebook(notebook.id);
    if (!ok) {
      window.alert('至少保留一个错题本');
      return;
    }
    navigate('/mistakes');
  };

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader
          title={notebook.name}
          subtitle={`${notebookMistakes.length} 道错题`}
          backTo="/mistakes"
          trailing={
            <button
              type="button"
              onClick={handleDeleteNotebook}
              className="rounded-xl p-2 text-ink-faint transition hover:bg-macaron-pink/40 hover:text-macaron-deep-pink"
              aria-label="删除错题本"
            >
              <Trash2 className="h-4 w-4" strokeWidth={2} />
            </button>
          }
        />
      </div>

      {pending.length > 0 && (
        <div className="app-enter alert-banner alert-banner-warn">
          <p className="mb-2 font-extrabold">{pending.length} 道错题待深度解析（T+1 或低峰期）</p>
          {pending.map((m) => (
            <button
              key={m.id}
              type="button"
              className="mr-3 text-xs font-bold text-macaron-deep-peach underline"
              onClick={() => complete(m.id)}
            >
              模拟解析完成：{m.title.slice(0, 12)}…
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        {notebookMistakes.length === 0 ? (
          <div className="app-enter py-12 text-center">
            <p className="text-sm font-medium text-ink-muted">本错题本还没有题目</p>
            <Link to="/upload" className="btn-primary mt-4 inline-flex text-xs">
              去录入错题
            </Link>
          </div>
        ) : (
          notebookMistakes.map((m) => (
            <div key={m.id} className="app-enter">
              <MistakeCard mistake={m} onDelete={deleteMistake} />
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
