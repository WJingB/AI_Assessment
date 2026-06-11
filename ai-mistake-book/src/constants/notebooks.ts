import type { MistakeItem, MistakeNotebook } from '@/types';
import { SUBJECT_OPTIONS } from '@/constants/userProfile';

export const NOTEBOOK_THEME_KEYS = ['peach', 'sky', 'lemon', 'mint', 'pink', 'lavender'] as const;

export type NotebookThemeKey = (typeof NOTEBOOK_THEME_KEYS)[number];

export const NOTEBOOK_THEMES: Record<
  NotebookThemeKey,
  { card: string; icon: string; badge: string }
> = {
  peach: {
    card: 'bg-macaron-peach/75 ring-white/80',
    icon: 'text-macaron-deep-peach',
    badge: 'bg-macaron-peach/70 text-macaron-deep-peach ring-1 ring-white/60',
  },
  sky: {
    card: 'bg-macaron-sky/75 ring-white/80',
    icon: 'text-macaron-deep-sky',
    badge: 'bg-macaron-sky/70 text-macaron-deep-sky ring-1 ring-white/60',
  },
  lemon: {
    card: 'bg-macaron-lemon/75 ring-white/80',
    icon: 'text-[#B8962E]',
    badge: 'bg-macaron-lemon/70 text-[#B8962E] ring-1 ring-white/60',
  },
  mint: {
    card: 'bg-macaron-mint/75 ring-white/80',
    icon: 'text-macaron-deep-mint',
    badge: 'bg-macaron-mint/70 text-macaron-deep-mint ring-1 ring-white/60',
  },
  pink: {
    card: 'bg-macaron-pink/75 ring-white/80',
    icon: 'text-macaron-deep-pink',
    badge: 'bg-macaron-pink/70 text-macaron-deep-pink ring-1 ring-white/60',
  },
  lavender: {
    card: 'bg-macaron-lavender/75 ring-white/80',
    icon: 'text-macaron-deep-lavender',
    badge: 'bg-macaron-lavender/70 text-macaron-deep-lavender ring-1 ring-white/60',
  },
};

export function notebookTheme(index: number): NotebookThemeKey {
  return NOTEBOOK_THEME_KEYS[index % NOTEBOOK_THEME_KEYS.length];
}

export function createNotebookId(): string {
  return `notebook-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeNotebookName(name: string): string {
  return name.trim().slice(0, 20);
}

export function buildDefaultNotebooks(): MistakeNotebook[] {
  const now = Date.now();
  return SUBJECT_OPTIONS.slice(0, 4).map((name, i) => ({
    id: createNotebookId(),
    name,
    createdAt: now - i,
  }));
}

export function migrateNotebooksAndMistakes(
  mistakes: MistakeItem[],
  savedNotebooks?: MistakeNotebook[]
): { notebooks: MistakeNotebook[]; mistakes: MistakeItem[] } {
  let notebooks = savedNotebooks?.length ? savedNotebooks : buildDefaultNotebooks();

  if (notebooks.length === 0) {
    notebooks = buildDefaultNotebooks();
  }

  const findNotebookForSubject = (subject: string) => {
    const byName = notebooks.find((n) => n.name === subject);
    if (byName) return byName.id;
    const math = notebooks.find((n) => n.name === '数学');
    return math?.id ?? notebooks[0].id;
  };

  const migratedMistakes = mistakes.map((m) => {
    if (m.notebookId && notebooks.some((n) => n.id === m.notebookId)) {
      return m;
    }
    return { ...m, notebookId: findNotebookForSubject(m.subject) };
  });

  return { notebooks, mistakes: migratedMistakes };
}
