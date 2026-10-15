import Path from '@/paths/routingPath.js';

// 기업 회원 전용 화면. meta.companyOnly면 라우터 가드가 기업 회원인지 확인한다
export const routeBiz = [
  {
    path: Path.biz.home,
    name: 'BizHome',
    component: () => import('@/pages/biz/BizHome.vue'),
    meta: { title: '기업 홈', requiresAuth: true, companyOnly: true, layout: { pageType: 'biz' } },
  },
];
