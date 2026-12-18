import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';

/*
 * meta.guestOnly 화면(로그인 전 기업 소개)에 로그인한 회원이 오면 보낼 곳
 * 기업 회원은 기업 홈, 그 외 회원은 이 화면 그대로(기업 홈 샘플 안에 머문다). 토큰이 아직 유효한지는 라우터 가드(routes/index.js)가 먼저 확인한다
 */
export const guestRedirect = () => (useAuthStore().isCompany ? Path.biz.home : Path.biz.guest);

// 기업 회원 전용 화면. meta.companyOnly면 라우터 가드가 기업 회원인지 확인한다
export const routeBiz = [
  {
    path: Path.biz.guest,
    name: 'BizGuest',
    component: () => import('@/pages/biz/BizGuest.vue'),
    meta: { title: '기업 회원', guestOnly: true, layout: { pageType: 'common' } },
  },
  {
    path: Path.biz.home,
    name: 'BizHome',
    component: () => import('@/pages/biz/BizHome.vue'),
    meta: { title: '기업 홈', requiresAuth: true, companyOnly: true, layout: { pageType: 'biz' } },
  },
];
