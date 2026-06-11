import { create } from 'zustand';
import { adminMockApi } from '@/services/mockApi';
import type { AdminSession, PlatformConfig, UserPermissionOverride } from '@/types/admin';
import type { UserStatus, UserTier } from '@/types/shared';

interface AdminState {
  session: AdminSession | null;
  refreshKey: number;
  init: () => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  bump: () => void;
  updateUserStatus: (id: string, status: UserStatus) => void;
  updateUserTier: (id: string, tier: UserTier) => void;
  updateUserPermissions: (id: string, override: UserPermissionOverride | undefined) => void;
  deleteMistake: (userId: string, mistakeId: string) => void;
  savePlatformConfig: (config: PlatformConfig) => void;
  resetDemo: () => void;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  session: null,
  refreshKey: 0,

  init: () => {
    set({ session: adminMockApi.getSession() });
  },

  login: (username, password) => {
    const session = adminMockApi.login(username, password);
    if (session) {
      set({ session, refreshKey: get().refreshKey + 1 });
      return true;
    }
    return false;
  },

  logout: () => {
    const u = get().session?.username;
    if (u) adminMockApi.logout(u);
    set({ session: null });
  },

  bump: () => set({ refreshKey: get().refreshKey + 1 }),

  updateUserStatus: (id, status) => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.updateUserStatus(id, status, admin);
    get().bump();
  },

  updateUserTier: (id, tier) => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.updateUserTier(id, tier, admin);
    get().bump();
  },

  updateUserPermissions: (id, override) => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.updateUserPermissions(id, override, admin);
    get().bump();
  },

  deleteMistake: (userId, mistakeId) => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.deleteMistake(userId, mistakeId, admin);
    get().bump();
  },

  savePlatformConfig: (config) => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.updatePlatformConfig(config, admin);
    get().bump();
  },

  resetDemo: () => {
    const admin = get().session?.username ?? 'admin';
    adminMockApi.resetDemoData(admin);
    get().bump();
  },
}));
