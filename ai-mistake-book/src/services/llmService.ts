import type { OcrParseInput } from '@/services/ocrTypes';
import { isMockMode } from '@/utils/env';
import * as mock from '@/services/mock/mockLlmService';
import * as real from '@/services/real/realLlmService';

export type { OcrParseInput } from '@/services/ocrTypes';

export async function ocrParse(input: OcrParseInput = {}) {
  if (isMockMode()) return mock.mockOcrParse(input);
  return real.realOcrParse(input);
}

export async function getAdaptivePush(coldStart: string, tier: 'free' | 'paid') {
  if (isMockMode()) return mock.mockGetPushQuestions(coldStart, tier);
  return real.realGetPushQuestions(coldStart, tier);
}

export function getRuntimeMode(): 'mock' | 'real' {
  return isMockMode() ? 'mock' : 'real';
}
