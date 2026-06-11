import {
  DEFAULT_PLATFORM_CONFIG,
  mergePlatformConfig,
  PLATFORM_CONFIG_KEY,
} from '@/constants/platformConfig';
import { buildSeedUsers } from '@/mock/seedUsers';
import type {
  AdminDatabase,
  AdminSession,
  AppUserRecord,
  AuditAction,
  AuditLogEntry,
  PlatformConfig,
  UserPermissionOverride,
} from '@/types/admin';
import type { UserStatus, UserTier } from '@/types/shared';
import { loadJson, saveJson } from '@/utils/storage';

const ADMIN_DB_KEY = 'admin-console-v1';
const ADMIN_SESSION_KEY = 'admin-session-v1';

function auditId() {
  return `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadDb(): AdminDatabase {
  const fallback: AdminDatabase = {
    users: buildSeedUsers(),
    platformConfig: DEFAULT_PLATFORM_CONFIG,
    auditLogs: [],
  };
  const saved = loadJson<Partial<AdminDatabase>>(ADMIN_DB_KEY, {});
  return {
    users: saved.users ?? fallback.users,
    platformConfig: mergePlatformConfig(saved.platformConfig),
    auditLogs: saved.auditLogs ?? [],
  };
}

function saveDb(db: AdminDatabase) {
  saveJson(ADMIN_DB_KEY, db);
  saveJson(PLATFORM_CONFIG_KEY, db.platformConfig);
}

function appendLog(
  db: AdminDatabase,
  adminUsername: string,
  action: AuditAction,
  target: string,
  detail: string
): AdminDatabase {
  const entry: AuditLogEntry = {
    id: auditId(),
    adminUsername,
    action,
    target,
    detail,
    timestamp: Date.now(),
  };
  return {
    ...db,
    auditLogs: [entry, ...db.auditLogs].slice(0, 200),
  };
}

export const adminMockApi = {
  login(username: string, password: string): AdminSession | null {
    const expectedUser = import.meta.env.VITE_ADMIN_USERNAME ?? 'admin';
    const expectedPass = import.meta.env.VITE_ADMIN_PASSWORD ?? 'admin123';
    if (username === expectedUser && password === expectedPass) {
      const session: AdminSession = {
        username,
        role: 'super_admin',
        loginAt: Date.now(),
      };
      saveJson(ADMIN_SESSION_KEY, session);
      const db = loadDb();
      saveDb(appendLog(db, username, 'login', 'system', '管理员登录'));
      return session;
    }
    return null;
  },

  logout(username: string) {
    const db = loadDb();
    saveDb(appendLog(db, username, 'logout', 'system', '管理员登出'));
    localStorage.removeItem(ADMIN_SESSION_KEY);
  },

  getSession(): AdminSession | null {
    return loadJson<AdminSession | null>(ADMIN_SESSION_KEY, null);
  },

  getDashboardStats() {
    const db = loadDb();
    const active = db.users.filter((u) => u.status === 'active').length;
    const mistakes = db.users.reduce((s, u) => s + u.mistakes.length, 0);
    const practices = db.users.reduce((s, u) => s + u.csm.todayPracticeCount, 0);
    return {
      userTotal: db.users.length,
      userActive: active,
      mistakeTotal: mistakes,
      practiceToday: practices,
      auditTotal: db.auditLogs.length,
    };
  },

  listUsers(): AppUserRecord[] {
    return loadDb().users;
  },

  getUser(id: string): AppUserRecord | undefined {
    return loadDb().users.find((u) => u.id === id);
  },

  updateUserStatus(id: string, status: UserStatus, admin: string) {
    let db = loadDb();
    db = {
      ...db,
      users: db.users.map((u) => (u.id === id ? { ...u, lastActiveAt: Date.now() } : u)),
    };
    db = {
      ...db,
      users: db.users.map((u) => (u.id === id ? { ...u, status } : u)),
    };
    db = appendLog(db, admin, 'user.status', id, `状态 → ${status}`);
    saveDb(db);
  },

  updateUserTier(id: string, tier: UserTier, admin: string) {
    let db = loadDb();
    db = {
      ...db,
      users: db.users.map((u) => (u.id === id ? { ...u, tier } : u)),
    };
    db = appendLog(db, admin, 'user.tier', id, `会员 → ${tier}`);
    saveDb(db);
    const key = `app-state-v1-${id}`;
    const saved = loadJson<Record<string, unknown>>(key, {});
    saveJson(key, { ...saved, userTier: tier });
  },

  updateUserPermissions(id: string, override: UserPermissionOverride | undefined, admin: string) {
    let db = loadDb();
    db = {
      ...db,
      users: db.users.map((u) =>
        u.id === id ? { ...u, permissionOverride: override } : u
      ),
    };
    db = appendLog(db, admin, 'user.permission', id, '更新用户权限覆盖');
    saveDb(db);
  },

  deleteMistake(userId: string, mistakeId: string, admin: string) {
    let db = loadDb();
    db = {
      ...db,
      users: db.users.map((u) => {
        if (u.id !== userId) return u;
        const mistakes = u.mistakes.filter((m) => m.id !== mistakeId);
        return {
          ...u,
          mistakes,
          flashcardQueue: u.flashcardQueue.filter((x) => x !== mistakeId),
          csm: { ...u.csm, totalMistakes: mistakes.length },
        };
      }),
    };
    db = appendLog(db, admin, 'data.delete_mistake', mistakeId, `用户 ${userId}`);
    saveDb(db);
  },

  getPlatformConfig(): PlatformConfig {
    return loadDb().platformConfig;
  },

  updatePlatformConfig(config: PlatformConfig, admin: string) {
    let db = loadDb();
    const next = { ...config, updatedAt: Date.now() };
    db = { ...db, platformConfig: next };
    db = appendLog(db, admin, 'config.update', 'platform', '更新全局配置');
    saveDb(db);
  },

  listAuditLogs(): AuditLogEntry[] {
    return loadDb().auditLogs;
  },

  listAllMistakes() {
    return loadDb().users.flatMap((u) =>
      u.mistakes.map((m) => ({
        ...m,
        userId: u.id,
        userNickname: u.profile.nickname,
      }))
    );
  },

  listAllBehaviorLogs() {
    return loadDb()
      .users.flatMap((u) => u.behaviorLogs)
      .sort((a, b) => b.timestamp - a.timestamp);
  },

  resetDemoData(admin: string) {
    let db: AdminDatabase = {
      users: buildSeedUsers(),
      platformConfig: DEFAULT_PLATFORM_CONFIG,
      auditLogs: loadDb().auditLogs,
    };
    db = appendLog(db, admin, 'config.update', 'system', '重置演示数据');
    saveDb(db);
  },
};
