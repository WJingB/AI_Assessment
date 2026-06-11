import { mergePlatformConfig, PLATFORM_CONFIG_KEY } from '@/constants/platformConfig';
import { migrateNotebooksAndMistakes } from '@/constants/notebooks';
import { DEFAULT_USER_PROFILE, normalizeUserProfile } from '@/constants/userProfile';
import { buildSeedUsers } from '@/mock/seedUsers';
import type { CsmState, MistakeItem, UserProfile, UserTier } from '@/types';
import type { AdminDatabase, AppUserRecord, UserSession } from '@/types/auth';
import {
  ADMIN_DB_KEY,
  DEMO_USER_PASSWORD,
  USER_SESSION_KEY,
} from '@/types/auth';
import { loadJson, saveJson } from '@/utils/storage';

export function userStorageKey(userId: string) {
  return `app-state-v1-${userId}`;
}

export function loadAdminDb(): AdminDatabase {
  const fallback = { users: buildSeedUsers() };
  const saved = loadJson<Partial<AdminDatabase>>(ADMIN_DB_KEY, {});
  return {
    users: saved.users ?? fallback.users,
    auditLogs: saved.auditLogs,
    platformConfig: saved.platformConfig,
  };
}

export function saveAdminDb(db: AdminDatabase) {
  const existing = loadJson<Partial<AdminDatabase>>(ADMIN_DB_KEY, {});
  saveJson(ADMIN_DB_KEY, {
    ...existing,
    users: db.users,
    auditLogs: existing.auditLogs ?? [],
    platformConfig: existing.platformConfig ?? mergePlatformConfig(null),
  });
  if (existing.platformConfig) {
    saveJson(PLATFORM_CONFIG_KEY, mergePlatformConfig(existing.platformConfig as Parameters<typeof mergePlatformConfig>[0]));
  }
}

export function ensureAdminDatabase() {
  const db = loadAdminDb();
  if (!db.users.length) {
    saveAdminDb({ users: buildSeedUsers() });
  }
}

export function listLoginUsers(): AppUserRecord[] {
  ensureAdminDatabase();
  return loadAdminDb().users;
}

export function findUser(userId: string): AppUserRecord | undefined {
  return loadAdminDb().users.find((u) => u.id === userId);
}

export function loadSession(): UserSession | null {
  return loadJson<UserSession | null>(USER_SESSION_KEY, null);
}

export function saveSession(session: UserSession) {
  saveJson(USER_SESSION_KEY, session);
}

export function clearSession() {
  localStorage.removeItem(USER_SESSION_KEY);
}

export interface LoginResult {
  ok: boolean;
  error?: string;
  user?: AppUserRecord;
}

export function validateLogin(userId: string, password: string): LoginResult {
  ensureAdminDatabase();
  if (password !== DEMO_USER_PASSWORD) {
    return { ok: false, error: '密码错误' };
  }
  const user = findUser(userId);
  if (!user) {
    return { ok: false, error: '账号不存在' };
  }
  if (user.status === 'disabled') {
    return { ok: false, error: '账号已停用，请联系管理员' };
  }
  if (user.status === 'frozen') {
    return { ok: false, error: '账号已冻结，请联系管理员' };
  }
  return { ok: true, user };
}

export interface UserPersistedSlice {
  userTier: UserTier;
  userProfile: UserProfile;
  notebooks: import('@/types').MistakeNotebook[];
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

function sliceFromAdminUser(user: AppUserRecord): UserPersistedSlice {
  const { notebooks, mistakes } = migrateNotebooksAndMistakes(user.mistakes, user.notebooks);
  const today = new Date().toISOString().slice(0, 10);
  return {
    userTier: user.tier,
    userProfile: normalizeUserProfile(user.profile),
    notebooks,
    mistakes,
    csm: user.csm,
    flashcardQueue: user.flashcardQueue,
    eveningReviewShownDate: null,
    todayPushViewCount: 0,
    todayBlankCount: 0,
    todayPushDate: today,
    todayBlankDate: today,
    probeCompleted: user.csm.cold_start_status === 'graduated',
  };
}

/** 管理端与用户端 tier 冲突时，付费状态优先，避免旧缓存覆盖管理员升级 */
export function resolveUserTier(adminTier: UserTier | undefined, clientTier: UserTier): UserTier {
  if (adminTier === 'paid' || clientTier === 'paid') return 'paid';
  return adminTier ?? clientTier;
}

export function patchUserPersistedTier(userId: string, tier: UserTier) {
  const key = userStorageKey(userId);
  const saved = loadJson<Partial<UserPersistedSlice>>(key, {});
  saveJson(key, { ...saved, userTier: tier });
}

export function loadUserPersisted(user: AppUserRecord): UserPersistedSlice {
  const fromAdmin = sliceFromAdminUser(user);
  const saved = loadJson<Partial<UserPersistedSlice>>(userStorageKey(user.id), {});
  const today = new Date().toISOString().slice(0, 10);
  const rawMistakes = saved.mistakes ?? fromAdmin.mistakes;
  const migrated = migrateNotebooksAndMistakes(rawMistakes, saved.notebooks ?? fromAdmin.notebooks);

  return {
    ...fromAdmin,
    ...saved,
    userTier: resolveUserTier(user.tier, saved.userTier ?? fromAdmin.userTier),
    userProfile: normalizeUserProfile(saved.userProfile ?? user.profile),
    notebooks: migrated.notebooks,
    mistakes: migrated.mistakes,
    csm: saved.csm ?? fromAdmin.csm,
    flashcardQueue: saved.flashcardQueue ?? fromAdmin.flashcardQueue,
    todayPushViewCount: saved.todayPushDate === today ? (saved.todayPushViewCount ?? 0) : 0,
    todayBlankCount: saved.todayBlankDate === today ? (saved.todayBlankCount ?? 0) : 0,
    todayPushDate: today,
    todayBlankDate: today,
  };
}

export function syncUserToAdminDb(userId: string, slice: UserPersistedSlice) {
  const db = loadAdminDb();
  db.users = db.users.map((u) =>
    u.id === userId
      ? {
          ...u,
          profile: slice.userProfile,
          tier: slice.userTier,
          notebooks: slice.notebooks,
          mistakes: slice.mistakes,
          csm: slice.csm,
          flashcardQueue: slice.flashcardQueue,
          lastActiveAt: Date.now(),
        }
      : u
  );
  saveAdminDb(db);
}

export function appendBehaviorLog(userId: string, action: string, detail: string) {
  const db = loadAdminDb();
  db.users = db.users.map((u) =>
    u.id === userId
      ? {
          ...u,
          behaviorLogs: [
            {
              id: `b-${Date.now()}`,
              userId,
              action,
              detail,
              timestamp: Date.now(),
            },
            ...u.behaviorLogs,
          ].slice(0, 50),
          lastActiveAt: Date.now(),
        }
      : u
  );
  saveAdminDb(db);
}

export function emptyPersistedSlice(): UserPersistedSlice {
  const today = new Date().toISOString().slice(0, 10);
  return {
    userTier: 'free',
    userProfile: DEFAULT_USER_PROFILE,
    notebooks: [],
    mistakes: [],
    csm: {
      cold_start_status: 'insufficient',
      totalMistakes: 0,
      kgMasteries: [],
      tag_correction_log: [],
      todayEntryCount: 0,
      todayPracticeCount: 0,
      weekEntryCount: 0,
      conqueredNodes: [],
      pendingErrorCauses: [],
    },
    flashcardQueue: [],
    eveningReviewShownDate: null,
    todayPushViewCount: 0,
    todayBlankCount: 0,
    todayPushDate: today,
    todayBlankDate: today,
    probeCompleted: false,
  };
}
