import type { PlatformConfig } from '@/types/admin';

export const PLATFORM_CONFIG_KEY = 'platform-config-v1';

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  version: 1,
  updatedAt: Date.now(),
  llm: {
    forceMock: null,
    model: 'doubao-1-5-vision-pro-32k-250115',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  },
  features: {
    upload: true,
    flashcard: true,
    blankPractice: true,
    push: true,
    eveningReview: true,
    knowledgeGraph: true,
    probe: true,
    aiCompanion: false,
  },
  menus: {
    home: true,
    upload: true,
    push: true,
    profile: true,
  },
  operations: {
    deleteMistake: true,
    editProfile: true,
    createNotebook: true,
  },
  quotas: {
    freeDailyPushLimit: 3,
    paidDailyPushLimit: 15,
    freeDailyBlankLimit: 1,
  },
  display: {
    appTitle: 'AI 智能错题本',
    subtitleMock: 'Mock 演示模式',
    subtitleReal: '真实 API 模式',
    peakHourHint: true,
    demoEveningButton: true,
  },
};

export function mergePlatformConfig(raw: Partial<PlatformConfig> | null | undefined): PlatformConfig {
  if (!raw) return { ...DEFAULT_PLATFORM_CONFIG, updatedAt: Date.now() };
  return {
    ...DEFAULT_PLATFORM_CONFIG,
    ...raw,
    llm: { ...DEFAULT_PLATFORM_CONFIG.llm, ...raw.llm },
    features: { ...DEFAULT_PLATFORM_CONFIG.features, ...raw.features },
    menus: { ...DEFAULT_PLATFORM_CONFIG.menus, ...raw.menus },
    operations: { ...DEFAULT_PLATFORM_CONFIG.operations, ...raw.operations },
    quotas: { ...DEFAULT_PLATFORM_CONFIG.quotas, ...raw.quotas },
    display: { ...DEFAULT_PLATFORM_CONFIG.display, ...raw.display },
    updatedAt: raw.updatedAt ?? Date.now(),
  };
}
