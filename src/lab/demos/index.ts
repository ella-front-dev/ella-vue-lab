/*
 * 실험 상세에 끼워 넣는 데모 컴포넌트. experiments.ts의 demo.component 이름 → 컴포넌트
 * 데모는 상세를 열 때만 불러온다
 */
import { defineAsyncComponent, type Component } from 'vue';

export const demoComponents: Record<string, Component> = {
  'parallel-load': defineAsyncComponent(() => import('./ParallelLoadDemo.vue')),
  'login-redirect': defineAsyncComponent(() => import('./LoginRedirectDemo.vue')),
  'promo-banner': defineAsyncComponent(() => import('./PromoBannerDemo.vue')),
};
