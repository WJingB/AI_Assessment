import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, FolderPlus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { CreateNotebookModal } from '@/components/CreateNotebookModal';
import { PageHeader } from '@/components/PageHeader';
import { PageShell } from '@/components/PageShell';
import { NOTEBOOK_THEMES, notebookTheme } from '@/constants/notebooks';
import { useAppStore } from '@/store/useAppStore';

export function MistakesPage() {
  const notebooks = useAppStore((s) => s.notebooks);
  const mistakes = useAppStore((s) => s.mistakes);
  const createNotebook = useAppStore((s) => s.createNotebook);
  const deleteNotebook = useAppStore((s) => s.deleteNotebook);
  const [createOpen, setCreateOpen] = useState(false);

  const handleDeleteNotebook = (id: string, name: string, count: number) => {
    const msg =
      count > 0
        ? `确定删除「${name}」吗？其中的 ${count} 道错题将一并删除，且无法恢复。`
        : `确定删除「${name}」吗？`;
    if (!window.confirm(msg)) return;
    const ok = deleteNotebook(id);
    if (!ok) {
      window.alert('至少保留一个错题本');
    }
  };

  return (
    <PageShell>
      <div className="app-enter">
        <PageHeader title="我的错题本" subtitle="按科目分类浏览与管理" backTo="/profile" />
      </div>

      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        className="app-enter btn-secondary cute-interactive w-full"
        data-base-bg="rgba(255, 255, 255, 0.95)"
        data-hover-bg="rgba(255, 243, 196, 0.65)"
      >
        <FolderPlus className="h-4 w-4 text-macaron-deep-peach" strokeWidth={2} />
        新建错题本
      </button>

      {notebooks.length === 0 ? (
        <p className="app-enter py-12 text-center text-sm font-medium text-ink-muted">暂无错题本，请先新建一个</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {notebooks.map((nb, index) => {
            const count = mistakes.filter((m) => m.notebookId === nb.id).length;
            const theme = NOTEBOOK_THEMES[notebookTheme(index)];
            return (
              <div key={nb.id} className="app-enter group relative">
                <Link
                  to={`/mistakes/notebook/${nb.id}`}
                  className={clsx(
                    'card-cute cute-interactive block min-h-[112px] p-4 ring-1 active:scale-[0.98]',
                    theme.card
                  )}
                  data-base-bg="rgba(255, 255, 255, 0.75)"
                  data-hover-bg="#FFFFFF"
                >
                  <BookOpen className={clsx('mb-2 h-6 w-6', theme.icon)} strokeWidth={2} />
                  <p className="truncate pr-4 text-sm font-extrabold text-ink">{nb.name}</p>
                  <p className="mt-1 text-xs font-medium text-ink-muted">{count} 道错题</p>
                  <ChevronRight className="absolute bottom-4 right-3 h-4 w-4 text-ink-faint" strokeWidth={2} />
                </Link>
                <button
                  type="button"
                  onClick={() => handleDeleteNotebook(nb.id, nb.name, count)}
                  className="absolute right-2 top-2 rounded-xl p-1.5 text-ink-faint opacity-100 transition hover:bg-macaron-pink/40 hover:text-macaron-deep-pink sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
                  aria-label={`删除${nb.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <CreateNotebookModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={(name) => {
          createNotebook(name);
        }}
      />
    </PageShell>
  );
}
