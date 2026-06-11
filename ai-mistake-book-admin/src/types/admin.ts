import type { UserTier } from './shared';

export type AdminRole = 'super_admin' | 'operator';

export interface FeatureFlags {
  upload: boolean;
  flashcard: boolean;
  blankPractice: boolean;
  push: boolean;
  eveningReview: boolean;
  knowledgeGraph: boolean;
  probe: boolean;
  aiCompanion: boolean;
}

export interface MenuFlags {
  home: boolean;
  upload: boolean;
  push: boolean;
  profile: boolean;
}

export interface OperationFlags {
  deleteMistake: boolean;
  editProfile: boolean;
  createNotebook: boolean;
}

export interface QuotaConfig {
  freeDailyPushLimit: number;
  paidDailyPushLimit: number;
  freeDailyBlankLimit: number;
}

export interface LlmPolicy {
  /** null=遵循用户端 .env；true=强制 Mock；false=允许真实 API（需 Key） */
  forceMock: boolean | null;
  model: string;
  baseUrl: string;
}

export interface DisplayConfig {
  appTitle: string;
  subtitleMock: string;
  subtitleReal: string;
  peakHourHint: boolean;
  demoEveningButton: boolean;
}

/** 与用户端共用的 localStorage 键 platform-config-v1 */
export interface PlatformConfig {
  version: number;
  updatedAt: number;
  llm: LlmPolicy;
  features: FeatureFlags;
  menus: MenuFlags;
  operations: OperationFlags;
  quotas: QuotaConfig;
  display: DisplayConfig;
}

export interface UserPermissionOverride {
  tier?: UserTier;
  features?: Partial<FeatureFlags>;
  menus?: Partial<MenuFlags>;
  operations?: Partial<OperationFlags>;
}

export interface AppUserRecord {
  id: string;
  profile: import('./shared').UserProfile;
  tier: UserTier;
  status: import('./shared').UserStatus;
  notebooks: import('./shared').MistakeNotebook[];
  mistakes: import('./shared').MistakeItem[];
  csm: import('./shared').CsmState;
  flashcardQueue: string[];
  permissionOverride?: UserPermissionOverride;
  behaviorLogs: import('./shared').BehaviorLog[];
  createdAt: number;
  lastActiveAt: number;
}

export type AuditAction =
  | 'login'
  | 'logout'
  | 'user.status'
  | 'user.tier'
  | 'user.permission'
  | 'config.update'
  | 'data.delete_mistake'
  | 'data.delete_user';

export interface AuditLogEntry {
  id: string;
  adminUsername: string;
  action: AuditAction;
  target: string;
  detail: string;
  timestamp: number;
}

export interface AdminSession {
  username: string;
  role: AdminRole;
  loginAt: number;
}

export interface AdminDatabase {
  users: AppUserRecord[];
  platformConfig: PlatformConfig;
  auditLogs: AuditLogEntry[];
}
