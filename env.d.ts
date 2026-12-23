/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_AUTH_PREFIX: string;
  readonly VITE_JOB_PREFIX: string;
  /** 'N'이면 개발 모드에서도 MSW를 끈다 */
  readonly VITE_USE_MSW?: string;
  /** MSW를 끄고 실제 API 서버에 붙을 때의 프록시 대상 */
  readonly VITE_PROXY_TARGET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  // 컴포넌트마다 props·emits가 달라 모듈 선언에서는 정할 수 없다
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const component: DefineComponent<object, object, any>;
  export default component;
}
