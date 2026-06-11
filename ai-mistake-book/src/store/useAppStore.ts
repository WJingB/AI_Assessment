import { create } from 'zustand';
import type {
  CsmState,
  DailyReportPayload,
  ErrorCauseTag,
  MistakeItem,
  MistakeNotebook,
  PushQuestion,
  UserProfile,
  UserTier,
  ColdStartStatus,
} from '@/types';
import { normalizeUserProfile } from '@/constants/userProfile';
import {
  createNotebookId,
  normalizeNotebookName,
} from '@/constants/notebooks';
import type { MistakeUploadInput } from '@/types/upload';
import { buildDailyReport } from '@/services/dailyReport';
import { getAdaptivePush, ocrParse } from '@/services/llmService';
import { resolveUploadImageUrl } from '@/utils/image';
import {
  deleteMistakeImages,
  migrateMistakesOffLocalStorage,
  persistMistakeImages,
  stripMistakeForPersist,
} from '@/utils/imageStore';
import { saveJson } from '@/utils/storage';
import { getFreeDailyBlankLimit, getPushLimit } from '@/utils/quota';
import type { UserSession } from '@/types/auth';
import {
  appendBehaviorLog,
  clearSession,
  emptyPersistedSlice,
  ensureAdminDatabase,
  findUser,
  loadSession,
  loadUserPersisted,
  resolveUserTier,
  saveSession,
  syncUserToAdminDb,
  userStorageKey,
  validateLogin,
} from '@/services/userAuth';

interface PersistedSlice {
  userTier: UserTier;
  userProfile: UserProfile;
  notebooks: MistakeNotebook[];
  mistakes: MistakeItem[];
  csm: CsmState;
  flashcardQueue: string[];
  eveningReviewShownDate: string | null;
  todayPushViewCount: number;
  todayBlankCount: number;
  todayPushDate: string;
  todayBlankDate: string;
  probeCompleted: boolean;
}

interface AppState extends PersistedSlice {
  session: UserSession | null;
  pushQuestions: PushQuestion[];
  dailyReport: DailyReportPayload | null;
  showEveningReview: boolean;
  showUpgradeModal: boolean;
  upgradeMessage: string;
  isLoading: boolean;
  demoEveningReview: boolean;

  init: () => Promise<void>;
  restoreAuth: () => boolean;
  login: (userId: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  setUserTier: (tier: UserTier) => void;
  setUserProfile: (profile: UserProfile) => void;
  setDemoEveningReview: (v: boolean) => void;
  dismissEveningReview: () => void;
  openUpgrade: (message: string) => void;
  closeUpgrade: () => void;
  uploadMistake: (input: MistakeUploadInput) => Promise<MistakeItem | null>;
  completeDistillation: (id: string) => void;
  deleteMistake: (id: string) => void;
  createNotebook: (name: string) => MistakeNotebook | null;
  deleteNotebook: (id: string) => boolean;
  setMistakeNotebook: (mistakeId: string, notebookId: string) => void;
  getNotebook: (id: string) => MistakeNotebook | undefined;
  refreshPush: () => Promise<void>;
  markFlashcardMastered: (id: string) => void;
  correctErrorTag: (mistakeId: string, tag: ErrorCauseTag) => void;
  submitBlankPractice: (mistakeId: string, correctRate: number) => void;
  canUseBlank: (mistakeId: string) => boolean;
  canViewMorePush: () => boolean;
  incrementPushView: () => void;
  syncUserTierFromAdmin: () => void;
  completeProbe: () => void;
  refreshDailyReport: () => void;
  triggerEveningReviewDemo: () => void;
  getTodayMistakes: () => MistakeItem[];
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function coldStartAfterCount(count: number, probeCompleted: boolean): ColdStartStatus {
  if (count <= 1) return 'insufficient';
  if (count < 3) return 'probing';
  return probeCompleted ? 'graduated' : 'probing';
}

function getInitialAuthState(): PersistedSlice & { session: UserSession | null } {
  ensureAdminDatabase();
  const session = loadSession();
  if (!session) {
    return { ...emptyPersistedSlice(), session: null };
  }
  const user = findUser(session.userId);
  if (!user || user.status !== 'active') {
    clearSession();
    return { ...emptyPersistedSlice(), session: null };
  }
  return { ...loadUserPersisted(user), session };
}

async function persistNow(getState: () => AppState): Promise<void> {
  const state = getState();
  if (!state.session) return;

  const userId = state.session.userId;
  await persistMistakeImages(userId, state.mistakes);
  const mistakes = state.mistakes.map((m) => stripMistakeForPersist(userId, m));

  const adminUser = findUser(userId);
  const userTier = resolveUserTier(adminUser?.tier, state.userTier);
  const slice: PersistedSlice = {
    userTier,
    userProfile: state.userProfile,
    notebooks: state.notebooks,
    mistakes,
    csm: state.csm,
    flashcardQueue: state.flashcardQueue,
    eveningReviewShownDate: state.eveningReviewShownDate,
    todayPushViewCount: state.todayPushViewCount,
    todayBlankCount: state.todayBlankCount,
    todayPushDate: state.todayPushDate,
    todayBlankDate: state.todayBlankDate,
    probeCompleted: state.probeCompleted,
  };
  saveJson(userStorageKey(userId), slice);
  syncUserToAdminDb(userId, slice);
}

function persist(getState: () => AppState) {
  void persistNow(getState).catch((err) => {
    console.error('[persist]', err);
  });
}

async function hydrateUserMistakes(
  userId: string,
  mistakes: MistakeItem[],
  apply: (mistakes: MistakeItem[]) => void,
  getState: () => AppState
) {
  const { mistakes: next, migrated } = await migrateMistakesOffLocalStorage(userId, mistakes);
  apply(next);
  if (migrated) {
    await persistNow(getState);
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  ...getInitialAuthState(),
  pushQuestions: [],
  dailyReport: null,
  showEveningReview: false,
  showUpgradeModal: false,
  upgradeMessage: '',
  isLoading: false,
  demoEveningReview: false,

  restoreAuth: () => {
    const session = loadSession();
    if (!session) return false;
    const user = findUser(session.userId);
    if (!user || user.status !== 'active') {
      clearSession();
      set({ session: null, ...emptyPersistedSlice() });
      return false;
    }
    const slice = loadUserPersisted(user);
    set({
      session,
      ...slice,
    });
    void hydrateUserMistakes(user.id, slice.mistakes, (mistakes) => set({ mistakes }), get);
    return true;
  },

  login: async (userId, password) => {
    const result = validateLogin(userId, password);
    if (!result.ok || !result.user) {
      return { ok: false, error: result.error };
    }
    const user = result.user;
    const slice = loadUserPersisted(user);
    const session: UserSession = {
      userId: user.id,
      nickname: user.profile.nickname,
      loginAt: Date.now(),
    };
    saveSession(session);
    set({
      session,
      ...slice,
      pushQuestions: [],
      dailyReport: null,
      showEveningReview: false,
      showUpgradeModal: false,
    });
    void hydrateUserMistakes(user.id, slice.mistakes, (mistakes) => set({ mistakes }), get);
    appendBehaviorLog(userId, 'login', '用户登录成功');
    await get().init();
    return { ok: true };
  },

  logout: () => {
    const session = get().session;
    try {
      if (session) {
        persist(get);
        appendBehaviorLog(session.userId, 'logout', '用户退出登录');
      }
    } finally {
      clearSession();
      set({
        session: null,
        ...emptyPersistedSlice(),
        pushQuestions: [],
        dailyReport: null,
        showEveningReview: false,
        showUpgradeModal: false,
        demoEveningReview: false,
      });
    }
  },

  syncUserTierFromAdmin: () => {
    const session = get().session;
    if (!session) return;
    const user = findUser(session.userId);
    if (!user) return;
    const tier = resolveUserTier(user.tier, get().userTier);
    if (tier !== get().userTier) {
      set({
        userTier: tier,
        ...(tier === 'paid' ? { showUpgradeModal: false, upgradeMessage: '' } : {}),
      });
      get().refreshPush();
      get().refreshDailyReport();
    }
  },

  init: async () => {
    if (!get().session) return;
    get().syncUserTierFromAdmin();
    await get().refreshPush();
    get().refreshDailyReport();
    const state = get();
    const today = todayStr();
    if (state.demoEveningReview || (state.eveningReviewShownDate !== today && new Date().getHours() >= 22)) {
      set({ showEveningReview: true });
    }
    persist(get);
  },

  setUserTier: (tier) => {
    set({ userTier: tier });
    get().refreshPush();
    get().refreshDailyReport();
    persist(get);
  },

  setUserProfile: (profile) => {
    set({ userProfile: normalizeUserProfile(profile) });
    persist(get);
  },

  setDemoEveningReview: (v) => set({ demoEveningReview: v }),

  dismissEveningReview: () => {
    set({ showEveningReview: false, eveningReviewShownDate: todayStr() });
    persist(get);
  },

  openUpgrade: (message) => set({ showUpgradeModal: true, upgradeMessage: message }),
  closeUpgrade: () => set({ showUpgradeModal: false, upgradeMessage: '' }),

  uploadMistake: async (input) => {
    set({ isLoading: true });
    try {
      const questionImageUrl = await resolveUploadImageUrl(input.questionFile);
      const answerImageUrl = await resolveUploadImageUrl(input.answerFile);
      const result = await ocrParse({
        questionFile: input.questionFile,
        answerFile: input.answerFile,
        questionImageUrl,
        answerImageUrl,
      });
      const notebook = get().notebooks.find((n) => n.id === input.notebookId);
      const userTags = input.errorCauseTags?.slice(0, 2);
      const mistake: MistakeItem = {
        ...result.mistake,
        notebookId: input.notebookId,
        subject: notebook?.name ?? result.mistake.subject,
        ...(questionImageUrl ? { imageUrl: questionImageUrl } : {}),
        ...(answerImageUrl ? { userAnswerImageUrl: answerImageUrl } : {}),
        ...(userTags?.length
          ? {
              error_cause_tags: userTags,
              tag_source: 'user_corrected' as const,
              tag_confidence: 1,
              blankExercise: result.mistake.blankExercise
                ? { ...result.mistake.blankExercise, error_cause_tags: userTags }
                : result.mistake.blankExercise,
            }
          : {}),
      };
      set((s) => {
        const mistakes = [mistake, ...s.mistakes];
        const queue = mistake.distillation_status === 'completed'
          ? [mistake.id, ...s.flashcardQueue]
          : s.flashcardQueue;
        const csm: CsmState = {
          ...s.csm,
          totalMistakes: mistakes.length,
          todayEntryCount: s.csm.todayEntryCount + 1,
          weekEntryCount: s.csm.weekEntryCount + 1,
          cold_start_status:
            mistakes.length <= 1
              ? 'insufficient'
              : mistakes.length < 3
                ? 'probing'
                : s.probeCompleted
                  ? 'graduated'
                  : s.csm.cold_start_status,
        };
        return { mistakes, flashcardQueue: queue, csm };
      });
      get().refreshDailyReport();
      await persistNow(get);
      return mistake;
    } finally {
      set({ isLoading: false });
    }
  },

  completeDistillation: (id) => {
    set((s) => ({
      mistakes: s.mistakes.map((m) =>
        m.id === id ? { ...m, distillation_status: 'completed' as const } : m
      ),
      flashcardQueue: s.flashcardQueue.includes(id) ? s.flashcardQueue : [id, ...s.flashcardQueue],
    }));
    persist(get);
  },

  deleteMistake: (id) => {
    const session = get().session;
    set((s) => {
      const mistakes = s.mistakes.filter((m) => m.id !== id);
      return {
        mistakes,
        flashcardQueue: s.flashcardQueue.filter((x) => x !== id),
        csm: {
          ...s.csm,
          totalMistakes: mistakes.length,
          tag_correction_log: s.csm.tag_correction_log.filter((l) => l.mistakeId !== id),
          cold_start_status: coldStartAfterCount(mistakes.length, s.probeCompleted),
        },
      };
    });
    if (session) {
      void deleteMistakeImages(session.userId, id);
    }
    void get().refreshPush();
    get().refreshDailyReport();
    persist(get);
  },

  createNotebook: (name) => {
    const trimmed = normalizeNotebookName(name);
    if (!trimmed) return null;
    const notebook: MistakeNotebook = {
      id: createNotebookId(),
      name: trimmed,
      createdAt: Date.now(),
    };
    set((s) => ({ notebooks: [notebook, ...s.notebooks] }));
    persist(get);
    return notebook;
  },

  deleteNotebook: (id) => {
    const { notebooks, mistakes } = get();
    if (notebooks.length <= 1) return false;
    const target = notebooks.find((n) => n.id === id);
    if (!target) return false;

    const removingIds = new Set(mistakes.filter((m) => m.notebookId === id).map((m) => m.id));
    const nextMistakes = mistakes.filter((m) => m.notebookId !== id);
    set((s) => ({
      notebooks: s.notebooks.filter((n) => n.id !== id),
      mistakes: nextMistakes,
      flashcardQueue: s.flashcardQueue.filter((x) => !removingIds.has(x)),
      csm: {
        ...s.csm,
        totalMistakes: nextMistakes.length,
        tag_correction_log: s.csm.tag_correction_log.filter((l) => !removingIds.has(l.mistakeId)),
        cold_start_status: coldStartAfterCount(nextMistakes.length, s.probeCompleted),
      },
    }));
    void get().refreshPush();
    get().refreshDailyReport();
    persist(get);
    return true;
  },

  setMistakeNotebook: (mistakeId, notebookId) => {
    const notebook = get().notebooks.find((n) => n.id === notebookId);
    if (!notebook) return;
    set((s) => ({
      mistakes: s.mistakes.map((m) =>
        m.id === mistakeId ? { ...m, notebookId, subject: notebook.name } : m
      ),
    }));
    persist(get);
  },

  getNotebook: (id) => get().notebooks.find((n) => n.id === id),

  refreshPush: async () => {
    const { userTier, csm } = get();
    const list = await getAdaptivePush(csm.cold_start_status, userTier);
    if (userTier === 'free') {
      const history = get()
        .mistakes.sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 10)
        .map(
          (m): PushQuestion => ({
            id: `history-${m.id}`,
            type: 'history',
            title: m.title,
            subject: m.subject,
            difficulty: m.mastery_level,
            kg_node_id: m.kg_node_id,
            kg_node_name: m.kg_node_name,
            error_cause_tags: m.error_cause_tags,
          })
        );
      set({ pushQuestions: history });
    } else {
      set({ pushQuestions: list });
    }
    persist(get);
  },

  markFlashcardMastered: (id) => {
    set((s) => {
      const mistakes = s.mistakes.map((m) =>
        m.id === id ? { ...m, mastery_level: Math.min(1, m.mastery_level + 0.08) } : m
      );
      return {
        mistakes,
        flashcardQueue: s.flashcardQueue.filter((x) => x !== id),
        csm: {
          ...s.csm,
          todayPracticeCount: s.csm.todayPracticeCount + 1,
        },
      };
    });
    get().refreshDailyReport();
    persist(get);
  },

  correctErrorTag: (mistakeId, tag) => {
    set((s) => {
      const log = {
        mistakeId,
        fromTags: s.mistakes.find((m) => m.id === mistakeId)?.error_cause_tags ?? [],
        toTag: tag,
        timestamp: Date.now(),
      };
      const mistakes = s.mistakes.map((m) =>
        m.id === mistakeId
          ? {
              ...m,
              error_cause_tags: [tag],
              tag_source: 'user_corrected' as const,
              tag_confidence: 1,
            }
          : m
      );
      return {
        mistakes,
        csm: {
          ...s.csm,
          tag_correction_log: [...s.csm.tag_correction_log, log],
          pendingErrorCauses: s.csm.pendingErrorCauses.filter((t) => t !== tag),
        },
      };
    });
    persist(get);
  },

  submitBlankPractice: (mistakeId, correctRate) => {
    set((s) => {
      const delta = correctRate >= 0.8 ? 0.12 : correctRate >= 0.5 ? 0.05 : -0.03;
      const mistakes = s.mistakes.map((m) =>
        m.id === mistakeId
          ? { ...m, mastery_level: Math.max(0, Math.min(1, m.mastery_level + delta)) }
          : m
      );
      const m = mistakes.find((x) => x.id === mistakeId);
      const kgMasteries = s.csm.kgMasteries.map((k) =>
        k.kg_node_id === m?.kg_node_id
          ? { ...k, mastery_level: Math.max(0, Math.min(1, k.mastery_level + delta)) }
          : k
      );
      return {
        mistakes,
        todayBlankCount: s.todayBlankCount + 1,
        todayBlankDate: todayStr(),
        csm: {
          ...s.csm,
          todayPracticeCount: s.csm.todayPracticeCount + 1,
          kgMasteries,
          cold_start_status:
            s.csm.cold_start_status === 'probing' && s.probeCompleted ? 'graduated' : s.csm.cold_start_status,
        },
      };
    });
    get().refreshDailyReport();
    persist(get);
  },

  canUseBlank: (mistakeId) => {
    const { userTier, mistakes, todayBlankCount, todayBlankDate } = get();
    const m = mistakes.find((x) => x.id === mistakeId);
    if (!m || m.distillation_status !== 'completed' || !m.blankExercise) return false;
    if (userTier === 'paid') return true;
    const today = todayStr();
    if (todayBlankDate !== today) return true;
    if (todayBlankCount >= getFreeDailyBlankLimit()) return false;
    const todayMistakes = get().getTodayMistakes();
    const firstToday = todayMistakes.sort((a, b) => a.createdAt - b.createdAt)[0];
    return firstToday?.id === mistakeId;
  },

  canViewMorePush: () => {
    const { userTier, todayPushViewCount, todayPushDate } = get();
    const today = todayStr();
    const count = todayPushDate === today ? todayPushViewCount : 0;
    return count < getPushLimit(userTier);
  },

  incrementPushView: () => {
    get().syncUserTierFromAdmin();
    const today = todayStr();
    const { userTier, todayPushViewCount, todayPushDate } = get();
    const count = todayPushDate === today ? todayPushViewCount : 0;
    const limit = getPushLimit(userTier);

    if (count >= limit) {
      if (userTier === 'free') {
        get().openUpgrade(
          `免费用户每日最多浏览 ${limit} 道推题，升级解锁完整自适应推送～`
        );
      }
      return;
    }

    set((s) => ({
      todayPushViewCount:
        s.todayPushDate === today ? s.todayPushViewCount + 1 : 1,
      todayPushDate: today,
    }));
    persist(get);
  },

  completeProbe: () => {
    set((s) => ({
      probeCompleted: true,
      csm: { ...s.csm, cold_start_status: 'graduated' },
    }));
    get().refreshPush();
    persist(get);
  },

  refreshDailyReport: () => {
    const { userTier, csm, mistakes } = get();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const mistakesToday = mistakes.filter((m) => m.createdAt >= todayStart.getTime()).length;
    const report = buildDailyReport(userTier, csm, mistakesToday);
    set({ dailyReport: report });
  },

  triggerEveningReviewDemo: () => {
    get().refreshDailyReport();
    set({ showEveningReview: true, demoEveningReview: true });
  },

  getTodayMistakes: () => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return get().mistakes.filter((m) => m.createdAt >= todayStart.getTime());
  },
}));
