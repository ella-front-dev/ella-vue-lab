import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import router from '@/routes/index.js';
import App from '@/App.vue';
import errorHandler from '@/plugins/errorHandler.js';
import chunkRecovery from '@/plugins/chunkRecovery.js';
import '@ds/style.css';
import '@ella-ds/tokens/themes/ella.css';
import '@ella-ds/css/index.css';
import '@/lab/lab.css';

// 개발 모드에서는 MSW가 API를 대신 응답한다. 첫 API 호출보다 먼저 시작해야 한다
// 운영 빌드에서는 조건이 false가 되어 이 블록과 src/mocks/가 번들에서 빠진다
if (import.meta.env.MODE === 'dev' && import.meta.env.VITE_USE_MSW !== 'N') {
  const { startMock } = await import('@/mocks/browser.js');
  await startMock();
}

// 화면 스타일 (공통·레이아웃, 그다음 화면 배치)
await import('@/styles/public/main.css');
await import('@/styles/shared/main.css');

createApp(App)
  .use(createPinia().use(createPersistedState()))
  .use(router)
  .use(errorHandler)
  .use(chunkRecovery, { router })
  .mount('#app');
