import { createRouter, createWebHistory, type RouteLocation } from 'vue-router';
import type { Tokens } from '@/types';
import Path, { inBizSample } from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import { actionRefreshToken, actionVerifyToken } from '@/composable/actions/useAuth';
import { showAlert } from '@/composable/utils/alertUtil';
import { routeAuth } from '@/routes/route-auth';
import { routeJob } from '@/routes/route-job';
import { guestRedirect, routeBiz } from '@/routes/route-biz';

// 예전 주소 → 새 주소. 샘플로 옮기기 전(/job/list 등), 하나였던 ATS 샘플(/samples/ats/...), 둘로 나뉘었던 채용 공고 샘플(/samples/jobs)
const OLD_PAGES: [string, string][] = [
  ['/auth/login', Path.auth.login],
  ['/job/list', Path.job.list],
  ['/job/detail', Path.job.detail],
  ['/job/regist', Path.job.regist],
  ['/biz', Path.biz.guest],
  ['/biz/home', Path.biz.home],
];
export const LEGACY_PATHS: [string, string][] = [
  ...OLD_PAGES,
  ['/samples/ats', Path.main],
  ...OLD_PAGES.map(([from, to]): [string, string] => [`/samples/ats${from}`, to]),
  ['/samples/jobs', Path.main],
  ['/samples/jobs/login', Path.auth.login],
];

const router = createRouter({
  history: createWebHistory(),
  routes: [
    // 연습장(meta.lab): 실험 목록·상세. meta.lab이 있으면 App.vue가 연습장 틀로 그린다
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
    // 채용 서비스 샘플: Path.main(/samples)과 그 아래
    {
      path: Path.main,
      name: 'Main',
      component: () => import('@/pages/MainPage.vue'),
      meta: { layout: { pageType: 'main' } },
    },
    ...routeAuth,
    ...routeJob,
    ...routeBiz,
    // 예전 주소 → 새 주소. 쿼리·해시는 그대로
    ...LEGACY_PATHS.map(([from, to]) => ({ path: from, redirect: (r: RouteLocation) => ({ path: to, query: r.query, hash: r.hash }) })),
    // 샘플 안의 없는 주소는 샘플 레이아웃으로, 나머지는 연습장 틀로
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
        authStore.setTokens(refreshed.data as Tokens);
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
  // 보낼 곳이 지금 화면이면(개인 회원이 로그인 전 기업 화면에 온 경우) 그대로 보여 준다
  if (to.meta.guestOnly) {
    if (!(await ensureValidToken())) return true;
    const target = guestRedirect();
    return target === to.path ? true : target;
  }
  if (!to.meta.requiresAuth) return true;
  // 기업 화면의 로그인은 로그인 전 기업 화면의 로그인 폼, 그 외는 로그인 화면
  const login = inBizSample(to.path) ? Path.biz.guest : Path.auth.login;
  if (!(await ensureValidToken())) return { path: login, query: { redirect: to.fullPath } };
  if (to.meta.companyOnly && !useAuthStore().isCompany) {
    showAlert({ contents: ['기업 회원만 이용할 수 있어요.'] });
    // 기업 화면이면 로그인 전 기업 화면, 그 외는 메인
    return inBizSample(to.path) ? Path.biz.guest : Path.main;
  }
  return true;
});

router.afterEach(to => {
  const appTitle = import.meta.env.VITE_APP_TITLE;
  document.title = to.meta.title ? `${to.meta.title} | ${appTitle}` : appTitle;
});

export default router;
