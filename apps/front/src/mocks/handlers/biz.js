import { http } from 'msw';
import { bizSummary, canPublishNow, findBizJobs, findJob, publishJob, repostJob, TALENTS } from '@/mocks/db.js';
import { bizCompany, bizDrafts, bizResumes } from '@/mocks/bizDb.js';
import { requireCompany } from '@/mocks/auth.js';
import { common, fail, getScenario, ok } from '@/mocks/scenario.js';

// 기업 회원 홈 서버 흉내. 모두 기업 회원만. 상황 바꾸기는 __mock.bizCase(name) (mocks/bizCase.js)
const P = import.meta.env.VITE_JOB_PREFIX;

const EMPTY_SUMMARY = { stats: { openJobCount: 0, applicantCount: 0, unreadCount: 0 }, recentJob: null };

export const bizHandlers = [
  // 회사 정보 + 보유 상품 + 기업 홈 판단용 원본 (영업허가증, 가입 방식, 결제 대기, 이용권, 쿠폰, 프로모션)
  http.get(`${P}/v1/biz/company`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    return ok(bizCompany(user.userId, user.userName));
  }),

  // 공고·지원자 현황 + 최근 공고
  http.get(`${P}/v1/biz/summary`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    return ok(getScenario() === 'empty' ? EMPTY_SUMMARY : bizSummary(user.userId));
  }),

  // 내 공고: ?status=OPEN|WAIT|CLOSED|ALL&size= (size=0이면 전부)
  http.get(`${P}/v1/biz/jobs`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    if (getScenario() === 'empty') return ok({ list: [], counts: { OPEN: 0, WAIT: 0, CLOSED: 0 } });
    const params = Object.fromEntries(new URL(request.url).searchParams);
    return ok(findBizJobs(user.userId, params));
  }),

  // 재등록: 내 공고만
  http.post(`${P}/v1/biz/jobs/:jobId/repost`, async ({ request, params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    const job = findJob(params.jobId);
    if (!job) return fail('E404', '공고를 찾을 수 없어요.');
    if (job.ownerId !== user.userId) return fail('E403', '내가 등록한 공고만 재등록할 수 있어요.');
    return ok({ jobId: repostJob(params.jobId, user.userId).jobId });
  }),

  // 즉시 게재: 내 공고 중 결제를 마친 예약 대기 공고만
  http.post(`${P}/v1/biz/jobs/:jobId/publish`, async ({ request, params }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    const job = findJob(params.jobId);
    if (!job) return fail('E404', '공고를 찾을 수 없어요.');
    if (job.ownerId !== user.userId) return fail('E403', '내가 등록한 공고만 게재할 수 있어요.');
    if (!canPublishNow(job)) return fail('E409', '예약된 대기 공고만 바로 게재할 수 있어요.');
    return ok({ jobId: publishJob(params.jobId).jobId });
  }),

  // 임시저장 공고 → { list: [{ draftId, title, savedAt }] }
  http.get(`${P}/v1/biz/drafts`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    return ok({ list: getScenario() === 'empty' ? [] : bizDrafts(user.userId) });
  }),

  // 인재 이력서 원본 + 우리 회사에 지원·열람한 인재 → { list, appliedIds, viewedIds }
  http.get(`${P}/v1/biz/resumes`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { user, response } = requireCompany(request);
    if (response) return response;
    if (getScenario() === 'empty') return ok({ list: [], appliedIds: [], viewedIds: [] });
    return ok(bizResumes(user.userId));
  }),

  // 추천 인재: ?size=
  http.get(`${P}/v1/biz/talents/recommend`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { response } = requireCompany(request);
    if (response) return response;
    if (getScenario() === 'empty') return ok({ list: [] });
    const size = Number(new URL(request.url).searchParams.get('size') || 6);
    return ok({ list: TALENTS.slice(0, size) });
  }),
];
