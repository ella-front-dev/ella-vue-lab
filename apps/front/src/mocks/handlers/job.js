import { http } from 'msw';
import { CATEGORIES, findJob, findJobs } from '@/mocks/db.js';
import { common, fail, getScenario, ok } from '@/mocks/scenario.js';

// 채용 공고 서버 흉내 (조회만, 로그인 없이)
const P = import.meta.env.VITE_JOB_PREFIX;

export const jobHandlers = [
  http.get(`${P}/v1/categories`, async () => {
    const blocked = await common();
    if (blocked) return blocked;
    return ok({ list: getScenario() === 'empty' ? [] : CATEGORIES });
  }),

  // 목록: ?page=&size=&keyword=&categoryCode=
  http.get(`${P}/v1/jobs`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    if (getScenario() === 'empty') return ok({ list: [], totalCount: 0 });
    const params = Object.fromEntries(new URL(request.url).searchParams);
    return ok(findJobs(params));
  }),

  // 상세: 조회할 때마다 조회수 +1
  http.get(`${P}/v1/jobs/:jobId`, async ({ params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const job = findJob(params.jobId, { countView: true });
    if (!job) return fail('E404', '공고를 찾을 수 없어요.');
    return ok(job);
  }),
];
