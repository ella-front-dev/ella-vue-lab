import axios from '@/api/useAxios.js';
import API from '@/end-point/end-points.js';

// 기업 회원 홈 API. 모두 기업 회원으로 로그인해야 한다

// 회사 정보 + 보유 상품 → { companyName, managerName, certifiedUntil, consultant, products,
//   member, area, license, pendingPayments, passes, coupons, promotions, firstJobRegisteredAt }
export const actionBizCompany = async () => {
  const result = await axios.call({ url: API.biz.company, method: 'GET' });
  return result?.data;
};

// 현황 → { stats: { openJobCount, applicantCount, unreadCount }, recentJob }
export const actionBizSummary = async () => {
  const result = await axios.call({ url: API.biz.summary, method: 'GET' });
  return result?.data;
};

// 내 공고: { status: 'OPEN'|'WAIT'|'CLOSED'|'ALL', size } → { list, counts }. size가 0이면 전부
export const actionBizJobs = async params => {
  const result = await axios.call({ url: API.biz.jobs, method: 'GET', params });
  return result?.data;
};

// 재등록: 같은 내용으로 새 공고를 만든다 → { jobId }
export const actionRepostJob = async jobId => {
  const result = await axios.call({ url: `${API.biz.jobs}/${jobId}/repost`, method: 'POST' });
  return result?.data;
};

// 즉시 게재: 결제를 마친 예약 대기 공고를 지금 게재한다 → { jobId }
export const actionPublishJob = async jobId => {
  const result = await axios.call({ url: `${API.biz.jobs}/${jobId}/publish`, method: 'POST' });
  return result?.data;
};

// 임시저장 공고 → { list: [{ draftId, title, savedAt }] }
export const actionBizDrafts = async () => {
  const result = await axios.call({ url: API.biz.drafts, method: 'GET' });
  return result?.data;
};

// 인재 이력서 원본 → { list, appliedIds, viewedIds }
export const actionBizResumes = async () => {
  const result = await axios.call({ url: API.biz.resumes, method: 'GET' });
  return result?.data;
};

// 추천 인재: { size } → { list }
export const actionRecommendTalents = async params => {
  const result = await axios.call({ url: API.biz.recommendTalents, method: 'GET', params });
  return result?.data;
};
