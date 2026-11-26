import { createRouter, createWebHistory } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionRefreshToken, actionVerifyToken } from '@/composable/actions/useAuth.js';
import { showAlert } from '@/composable/utils/alertUtil.js';
import { routeAuth } from '@/routes/route-auth.js';
import { routeJob } from '@/routes/route-job.js';
import { guestRedirect, routeBiz } from '@/routes/route-biz.js';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: Path.main,
      name: 'Main',
      component: () => import('@/pages/MainPage.vue'),
      meta: { layout: { pageType: 'main' } },
    },
    ...routeAuth,
    ...routeJob,
    ...routeBiz,
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/pages/NotFound.vue'),
      meta: { title: '페이지 없음', layout: { pageType: 'common' } },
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

router.beforeEach(async to => {
  // 로그인 전 화면: 유효하게 로그인한 회원은 돌려보내고, 만료된 로그인은 정리한 뒤 그대로 보여준다
  if (to.meta.guestOnly) return (await ensureValidToken()) ? guestRedirect() : true;
  if (!to.meta.requiresAuth) return true;
  if (!(await ensureValidToken())) return { path: Path.auth.login, query: { redirect: to.fullPath } };
  if (to.meta.companyOnly && !useAuthStore().isCompany) {
    showAlert({ contents: ['기업 회원만 이용할 수 있어요.'] });
    return Path.main;
  }
  return true;
});

router.afterEach(to => {
  const appTitle = import.meta.env.VITE_APP_TITLE;
  document.title = to.meta.title ? `${to.meta.title} | ${appTitle}` : appTitle;
});

export default router;
