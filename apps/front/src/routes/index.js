import { createRouter, createWebHistory } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionRefreshToken, actionVerifyToken } from '@/composable/actions/useAuth.js';
import { showAlert } from '@/composable/utils/alertUtil.js';
import { routeAuth } from '@/routes/route-auth.js';
import { routeJob } from '@/routes/route-job.js';
import { guestRedirect, routeBiz } from '@/routes/route-biz.js';

export const LEGACY_PATHS = [
  ['/auth/login', Path.auth.login],
  ['/job/list', Path.job.list],
  ['/job/detail', Path.job.detail],
  ['/job/regist', Path.job.regist],
  ['/biz', Path.biz.guest],
  ['/biz/home', Path.biz.home],
];

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 연습장(meta.lab): 실험 목록·상세, 샘플 목록. meta.lab이 있으면 App.vue가 연습장 틀로 그린다
    {
      path: Path.lab.home,
      name: 'LabHome',
      component: () => import('@/pages/lab/LabHome.vue'),
      meta: { title: '실험', lab: 'experiment' },
    },
    {
      path: Path.lab.detail(':slug'),
      name: 'LabDetail',
      component: () => import('@/pages/lab/LabDetail.vue'),
      meta: { title: '실험', lab: 'experiment' },
    },
    {
      path: Path.samples,
      name: 'Samples',
      component: () => import('@/pages/lab/SamplesPage.vue'),
      meta: { title: '샘플', lab: 'samples' },
    },
    // ATS 샘플: Path.main(/samples/ats)과 그 아래 화면들
    {
      path: Path.main,
      name: 'Main',
      component: () => import('@/pages/MainPage.vue'),
      meta: { layout: { pageType: 'main' } },
    },
    ...routeAuth,
    ...routeJob,
    ...routeBiz,
    // 예전 주소(샘플로 옮기기 전) → 새 주소. 쿼리·해시는 그대로
    ...LEGACY_PATHS.map(([from, to]) => ({ path: from, redirect: r => ({ path: to, query: r.query, hash: r.hash }) })),
    // ATS 샘플 안의 없는 주소는 샘플 레이아웃으로, 나머지는 연습장 틀로
    {
      path: `${Path.main}/:pathMatch(.*)*`,
      name: 'SampleNotFound',
      component: () => import('@/pages/NotFound.vue'),
      meta: { title: '페이지 없음', layout: { pageType: 'common' } },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/pages/NotFound.vue'),
      meta: { title: '페이지 없음', lab: 'page', layout: { pageType: 'common' } },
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
