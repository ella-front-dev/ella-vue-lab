import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import vuetify from 'vite-plugin-vuetify';

const require = createRequire(import.meta.url);

// 개발 서버에서 MSW 서비스 워커 파일을 node_modules에서 바로 제공한다 (public/에 복사하지 않음)
const mswWorkerPlugin = () => ({
  name: 'msw-worker',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/mockServiceWorker.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.end(readFileSync(require.resolve('msw/mockServiceWorker.js')));
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useMsw = mode === 'dev' && env.VITE_USE_MSW !== 'N';

  return {
    plugins: [vue(), vuetify({ autoImport: true }), useMsw && mswWorkerPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // 공통 디자인 컴포넌트. 별도 패키지가 나오면 이 줄이 패키지를 가리키게 바꾼다
        '@ds': fileURLToPath(new URL('./src/ds', import.meta.url)),
      },
    },
    server: {
      port: 8080,
      // 실제 API 서버에 붙을 때: .env.dev.local에 VITE_USE_MSW=N, VITE_PROXY_TARGET=서버 주소
      proxy: useMsw || !env.VITE_PROXY_TARGET
        ? undefined
        : { '/api': { target: env.VITE_PROXY_TARGET, changeOrigin: true } },
    },
    // main.js의 top-level await (MSW 시작, 스타일 선택)
    build: {
      target: 'es2022',
      outDir: 'dist',
    },
    optimizeDeps: {
      esbuildOptions: { target: 'es2022' },
    },
    // Vitest. 컴포넌트 테스트는 파일 맨 위에 `// @vitest-environment jsdom`
    test: {
      environment: 'node',
      include: ['src/**/*.test.js'],
    },
  };
});
