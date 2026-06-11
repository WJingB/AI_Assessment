import { loadPlatformConfig } from '@/utils/platformConfig';

export function isMockMode(): boolean {
  const platform = loadPlatformConfig();
  const useMock = import.meta.env.VITE_USE_MOCK;
  const apiKey = import.meta.env.VITE_LLM_API_KEY;

  if (platform.llm.forceMock === true) return true;
  if (platform.llm.forceMock === false) {
    return !(useMock === 'false' && apiKey && apiKey.trim().length > 0);
  }

  if (useMock === 'false' && apiKey && apiKey.trim().length > 0) {
    return false;
  }
  return true;
}

export function getLlmConfig() {
  const platform = loadPlatformConfig();
  return {
    apiKey: import.meta.env.VITE_LLM_API_KEY ?? '',
    baseUrl:
      platform.llm.baseUrl ||
      import.meta.env.VITE_LLM_BASE_URL ||
      'https://ark.cn-beijing.volces.com/api/v3',
    model:
      platform.llm.model ||
      import.meta.env.VITE_LLM_MODEL ||
      'doubao-1-5-vision-pro-32k-250115',
  };
}

/** 经 Vite 代理转发，避免浏览器直连火山方舟时的 CORS 限制 */
export function getLlmEndpoint(): string {
  return '/api/llm/chat/completions';
}

export function getLlmRequestHeaders(): Record<string, string> {
  return { 'Content-Type': 'application/json' };
}
