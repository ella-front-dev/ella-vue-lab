import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import vuetify from '@/plugins/vuetify.js';
import router from '@/routes/index.js';
import App from '@/App.vue';
import errorHandler from '@/plugins/errorHandler.js';
import chunkRecovery from '@/plugins/chunkRecovery.js';
import '@ds/style.css';
import '@ella-ds/tokens/themes/ella-vue-lab.css';
import '@ella-ds/css/index.css';

// 개발 모드에서는 MSW가 API를 대신 응답한다. 첫 API 호출보다 먼저 시작해야 한다
// 운영 빌드에서는 조건이 false가 되어 이 블록과 src/mocks/가 번들에서 빠진다
if (import.meta.env.MODE === 'dev' && import.meta.env.VITE_USE_MSW !== 'N') {
  const { startMock } = await import('@/mocks/browser.js');
  await startMock();
}

// 스타일: .env.local에 VITE_STYLE=private이고 src/styles/private/이 있으면 그것을, 아니면 공개 스타일을 쓴다
const privateStyle = import.meta.glob('./styles/private/main.css');
const loadPrivateStyle = import.meta.env.VITE_STYLE === 'private' && privateStyle['./styles/private/main.css'];
await (loadPrivateStyle ? loadPrivateStyle() : import('@/styles/public/main.css'));
// 어느 스타일이든 함께 쓰는 화면 배치 (변수만 쓰므로 위에서 고른 스타일의 값으로 그려진다)
await import('@/styles/shared/main.css');

createApp(App)
  .use(createPinia().use(createPersistedState()))
  .use(vuetify)
  .use(router)
  .use(errorHandler)
  .use(chunkRecovery, { router })
  .mount('#app');
