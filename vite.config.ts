/// <reference types="vitest" />
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';

const require = createRequire(import.meta.url);

// 개발 서버에서 MSW 서비스 워커 파일을 node_modules에서 바로 제공한다 (public/에 복사하지 않음)
const mswWorkerPlugin = (): Plugin => ({
  name: 'msw-worker',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/mockServiceWorker.js', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript');
      res.end(readFileSync(require.resolve('msw/mockServiceWorker.js')));
    });
  },
});

// 비공개 참고 자료(_doc/)는 저장소 루트 아래에 있다. fs.deny는 html 요청을 막지 못해 주소째 막는다
const denyDocPlugin = (): Plugin => ({
  name: 'deny-doc',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      // 점 경로·인코딩·역슬래시·대소문자(Windows)를 정리한 뒤 비교한다. 디코드할 수 없는 주소도 막는다
      let path: string;
      try {
        path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
      } catch {
        path = '/_doc';
      }
      path = path.replace(/\\/g, '/').replace(/\/{2,}/g, '/').toLowerCase();
      if (path !== '/_doc' && !path.startsWith('/_doc/')) return next();
      res.statusCode = 404;
      res.end();
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useMsw = mode === 'dev' && env.VITE_USE_MSW !== 'N';

  return {
    plugins: [vue(), denyDocPlugin(), useMsw && mswWorkerPlugin()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        // 공통 디자인 컴포넌트. 별도 패키지가 나오면 이 줄이 패키지를 가리키게 바꾼다
        '@ds': fileURLToPath(new URL('./src/ds', import.meta.url)),
      },
    },
    server: {
      port: 8080,
      // 저장소 루트가 앱 폴더라 비공개 참고 자료(_doc/)도 루트 아래에 있다. 개발 서버로 내보내지 않는다
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/_doc/**'] },
      // 실제 API 서버에 붙을 때: .env.dev.local에 VITE_USE_MSW=N, VITE_PROXY_TARGET=서버 주소
      proxy: useMsw || !env.VITE_PROXY_TARGET
        ? undefined
        : { '/api': { target: env.VITE_PROXY_TARGET, changeOrigin: true } },
    },
    // main.ts의 top-level await (MSW 시작)
    build: {
      target: 'es2022',
      outDir: 'dist',
    },
    optimizeDeps: {
      // 의존성 검색은 앱 진입점에서만 한다 (기본값은 루트 아래 모든 html이라 _doc/까지 훑는다)
      entries: ['index.html'],
      esbuildOptions: { target: 'es2022' },
    },
    // Vitest. 컴포넌트 테스트는 파일 맨 위에 `// @vitest-environment jsdom`
    test: {
      environment: 'node',
      include: ['src/**/*.test.{js,ts}'],
    },
  };
});
