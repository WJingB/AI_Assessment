import {
  mergePlatformConfig,
  PLATFORM_CONFIG_KEY,
} from '@/constants/platformConfig';
import type { PlatformConfig } from '@/types/platform';
import { loadJson } from '@/utils/storage';

export function loadPlatformConfig(): PlatformConfig {
  const raw = loadJson<Partial<PlatformConfig> | null>(PLATFORM_CONFIG_KEY, null);
  return mergePlatformConfig(raw ?? undefined);
}

export function isFeatureEnabled(key: keyof PlatformConfig['features']): boolean {
  return loadPlatformConfig().features[key];
}

export function isMenuEnabled(key: keyof PlatformConfig['menus']): boolean {
  return loadPlatformConfig().menus[key];
}

export function isOperationEnabled(key: keyof PlatformConfig['operations']): boolean {
  return loadPlatformConfig().operations[key];
}

export function getQuotaConfig() {
  return loadPlatformConfig().quotas;
}

export function getDisplayConfig() {
  return loadPlatformConfig().display;
}
