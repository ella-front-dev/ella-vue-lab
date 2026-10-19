import { createRouter, createWebHistory } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionRefreshToken, actionVerifyToken } from '@/composable/actions/useAuth.js';
import { routeAuth } from '@/routes/route-auth.js';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: Path.main,
      name: 'Main',
      component: () => import('@/pages/DashboardPage.vue'),
      meta: { title: '대시보드', requiresAuth: true, layout: { pageType: 'admin' } },
    },
    ...routeAuth,
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/pages/NotFound.vue'),
      meta: { title: '페이지 없음', layout: { pageType: 'none' } },
    },
  ],
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
});

/*
 * 토큰이 아직 쓸 수 있는지 서버에 묻는다. 만료면 리프레시 토큰으로 재발급한다
 * 쓸 수 없으면 로그아웃 상태로 만들고 false
 */
const ensureValidToken = async () => {
  const authStore = useAuthStore();
  if (!authStore.isLogin) return false;
  try {
    const verified = await actionVerifyToken({ accessToken: authStore.accessToken });
    if (verified?.code === '0000') return true;
    if (verified?.code === 'AUTH002') {
      const refreshed = await actionRefreshToken({ refreshToken: authStore.refreshToken });
      if (refreshed?.code === '0000') {
        authStore.setTokens(refreshed.data);
        return true;
      }
    }
  } catch (e) {
    console.error('[router] 토큰 확인 실패', e);
  }
  authStore.setLogout();
  return false;
};

// meta.requiresAuth인 화면은 토큰을 확인하고, 안 되면 로그인 화면으로 보낸다
router.beforeEach(async to => {
  if (!to.meta.requiresAuth) return true;
  if (!(await ensureValidToken())) return { path: Path.auth.login, query: { redirect: to.fullPath } };
  return true;
});

router.afterEach(to => {
  const appTitle = import.meta.env.VITE_APP_TITLE;
  document.title = to.meta.title ? `${to.meta.title} | ${appTitle}` : appTitle;
});

export default router;
