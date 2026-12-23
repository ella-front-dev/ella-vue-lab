import type { RouteRecordRaw } from 'vue-router';
import Path from '@/paths/routingPath';

// meta.requiresAuth: 로그인해야 들어갈 수 있는 화면 (라우터 가드가 토큰을 확인한다)
// meta.layout.pageType: 헤더 종류 (components/layout/PageLayout.vue). 없으면 main
export const routeJob: RouteRecordRaw[] = [
  {
    path: Path.job.list,
    name: 'JobList',
    component: () => import('@/pages/job/JobList.vue'),
    meta: { title: '채용 공고', layout: { pageType: 'main' } },
  },
  {
    path: Path.job.detail,
    name: 'JobDetail',
    component: () => import('@/pages/job/JobDetail.vue'),
    meta: { title: '채용 공고 상세', layout: { pageType: 'main' } },
  },
  {
    // ?jobId=가 있으면 수정, 없으면 등록
    path: Path.job.regist,
    name: 'JobRegist',
    component: () => import('@/pages/job/JobRegist.vue'),
    meta: { title: '채용 공고 등록', requiresAuth: true, companyOnly: true, layout: { pageType: 'main' } },
  },
];
