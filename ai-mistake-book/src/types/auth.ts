/** 与管理端 AppUserRecord 对齐 */

export type UserStatus = 'active' | 'disabled' | 'frozen';

export interface UserSession {
  userId: string;
  nickname: string;
  loginAt: number;
}

export interface BehaviorLog {
  id: string;
  userId: string;
  action: string;
  detail: string;
  timestamp: number;
}

export interface AppUserRecord {
  id: string;
  profile: import('@/types').UserProfile;
  tier: import('@/types').UserTier;
  status: UserStatus;
  notebooks: import('@/types').MistakeNotebook[];
  mistakes: import('@/types').MistakeItem[];
  csm: import('@/types').CsmState;
  flashcardQueue: string[];
  behaviorLogs: BehaviorLog[];
  createdAt: number;
  lastActiveAt: number;
}

export interface AdminDatabase {
  users: AppUserRecord[];
  auditLogs?: unknown[];
  platformConfig?: unknown;
}

export const ADMIN_DB_KEY = 'admin-console-v1';
export const USER_SESSION_KEY = 'user-session-v1';
export const DEMO_USER_PASSWORD = '123456';
