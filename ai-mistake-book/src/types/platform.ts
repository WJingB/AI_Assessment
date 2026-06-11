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

export interface PlatformConfig {
  version: number;
  updatedAt: number;
  llm: {
    forceMock: boolean | null;
    model: string;
    baseUrl: string;
  };
  features: FeatureFlags;
  menus: MenuFlags;
  operations: OperationFlags;
  quotas: {
    freeDailyPushLimit: number;
    paidDailyPushLimit: number;
    freeDailyBlankLimit: number;
  };
  display: {
    appTitle: string;
    subtitleMock: string;
    subtitleReal: string;
    peakHourHint: boolean;
    demoEveningButton: boolean;
  };
}
