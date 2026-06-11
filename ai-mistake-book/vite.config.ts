import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

function createLlmProxy(env: Record<string, string>) {
  const baseUrl = env.VITE_LLM_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3';
  const apiKey = env.VITE_LLM_API_KEY ?? '';

  return {
    '/api/llm': {
      target: baseUrl,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api\/llm/, ''),
      configure: (proxy: {
        on: (event: string, handler: (...args: unknown[]) => void) => void;
      }) => {
        proxy.on('proxyReq', (proxyReq: { setHeader: (k: string, v: string) => void }) => {
          if (apiKey.trim()) {
            proxyReq.setHeader('Authorization', `Bearer ${apiKey.trim()}`);
          }
        });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const llmProxy = createLlmProxy(env);

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: llmProxy,
    },
    preview: {
      proxy: llmProxy,
    },
  };
});
