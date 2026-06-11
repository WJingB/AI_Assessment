import type { UserTier } from '@/types';
import { getQuotaConfig } from '@/utils/platformConfig';

export function getPushLimit(tier: UserTier): number {
  const q = getQuotaConfig();
  return tier === 'paid' ? q.paidDailyPushLimit : q.freeDailyPushLimit;
}

export function getFreeDailyBlankLimit(): number {
  return getQuotaConfig().freeDailyBlankLimit;
}

/** @deprecated 使用 getFreeDailyBlankLimit() */
export const FREE_DAILY_BLANK_LIMIT = 1;
