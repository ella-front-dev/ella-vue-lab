import { http } from 'msw';
import { CATEGORIES, deleteJob, findJob, findJobs, insertJob, updateJob } from '@/mocks/db.js';
import { authenticate } from '@/mocks/auth.js';
import { common, fail, getScenario, ok } from '@/mocks/scenario.js';

// 채용 공고 서버 흉내. 조회는 로그인 없이, 등록은 기업 회원만, 수정·삭제는 작성자 본인만
const P = import.meta.env.VITE_JOB_PREFIX;

const validate = ({ title, categoryCode, closeDate }) => {
  if (!title?.trim() || !categoryCode || !closeDate) return fail('E400', '필수 항목을 입력해 주세요.');
  return undefined;
};

// 로그인 + 기업 회원 확인. 통과하면 { user }, 아니면 { response }
const requireCompany = request => {
  const auth = authenticate(request);
  if (auth.response) return auth;
  if (auth.user.memberType !== 'COMPANY') return { response: fail('E403', '기업 회원만 할 수 있어요.') };
  return auth;
};

// 수정·삭제할 공고 찾기 + 작성자 본인 확인. 통과하면 { job }, 아니면 { response }
const requireOwnJob = (jobId, user) => {
  const job = findJob(jobId);
  if (!job) return { response: fail('E404', '공고를 찾을 수 없어요.') };
  if (job.ownerId !== user.userId) return { response: fail('E403', '내가 등록한 공고만 수정·삭제할 수 있어요.') };
  return { job };
};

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

  // 상세: ?edit=Y(수정 화면에서 불러올 때)면 조회수를 올리지 않는다
  http.get(`${P}/v1/jobs/:jobId`, async ({ request, params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const countView = new URL(request.url).searchParams.get('edit') !== 'Y';
    const job = findJob(params.jobId, { countView });
    if (!job) return fail('E404', '공고를 찾을 수 없어요.');
    return ok(job);
  }),

  http.post(`${P}/v1/jobs`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    const body = await request.json();
    const invalid = validate(body);
    if (invalid) return invalid;
    return ok({ jobId: insertJob(body, user.userId).jobId });
  }),

  http.put(`${P}/v1/jobs/:jobId`, async ({ request, params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const auth = requireCompany(request);
    if (auth.response) return auth.response;
    const own = requireOwnJob(params.jobId, auth.user);
    if (own.response) return own.response;
    const body = await request.json();
    const invalid = validate(body);
    if (invalid) return invalid;
    return ok({ jobId: updateJob(params.jobId, body).jobId });
  }),

  http.delete(`${P}/v1/jobs/:jobId`, async ({ request, params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const auth = requireCompany(request);
    if (auth.response) return auth.response;
    const own = requireOwnJob(params.jobId, auth.user);
    if (own.response) return own.response;
    deleteJob(params.jobId);
    return ok();
  }),
];
