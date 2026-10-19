import Path from '@/paths/routingPath.js';

export const routeAuth = [
  {
    path: Path.auth.login,
    name: 'Login',
    component: () => import('@/pages/auth/LoginPage.vue'),
    meta: { title: '로그인', layout: { pageType: 'common' } },
  },
];
