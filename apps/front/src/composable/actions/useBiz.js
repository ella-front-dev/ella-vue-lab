import axios from '@/api/useAxios.js';
import API from '@/end-point/end-points.js';

// 기업 회원 홈 API. 모두 기업 회원으로 로그인해야 한다

// 회사 정보 + 보유 상품 → { companyName, managerName, certifiedUntil, consultant, products }
export const actionBizCompany = async () => {
  const result = await axios.call({ url: API.biz.company, method: 'GET' });
  return result?.data;
};

// 현황 → { stats: { openJobCount, applicantCount, unreadCount }, recentJob }
export const actionBizSummary = async () => {
  const result = await axios.call({ url: API.biz.summary, method: 'GET' });
  return result?.data;
};

// 내 공고: { status: 'OPEN'|'WAIT'|'CLOSED', size } → { list, counts }
export const actionBizJobs = async params => {
  const result = await axios.call({ url: API.biz.jobs, method: 'GET', params });
  return result?.data;
};

// 재등록: 같은 내용으로 새 공고를 만든다 → { jobId }
export const actionRepostJob = async jobId => {
  const result = await axios.call({ url: `${API.biz.jobs}/${jobId}/repost`, method: 'POST' });
  return result?.data;
};

// 추천 인재: { size } → { list }
export const actionRecommendTalents = async params => {
  const result = await axios.call({ url: API.biz.recommendTalents, method: 'GET', params });
  return result?.data;
};
