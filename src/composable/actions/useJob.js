import axios from '@/api/useAxios.js';
import API from '@/end-point/end-points.js';

// 채용 공고 목록: { page, size, keyword, categoryCode } → { list, totalCount }
export const actionJobList = async params => {
  const result = await axios.call({ url: API.job.jobs, method: 'GET', params });
  return result?.data;
};

// 채용 공고 상세. 수정 화면에서는 { edit: 'Y' }로 조회수를 올리지 않는다
export const actionJobDetail = async (jobId, params) => {
  const result = await axios.call({ url: `${API.job.jobs}/${jobId}`, method: 'GET', params });
  return result?.data;
};

// 직무 분류 목록 → { list: [{ categoryCode, categoryName }] }
export const actionCategoryList = async () => {
  const result = await axios.call({ url: API.job.categories, method: 'GET' });
  return result?.data;
};

// 등록·수정·삭제: 기업 회원만
export const actionInsertJob = async params => {
  const result = await axios.call({ url: API.job.jobs, method: 'POST', params });
  return result?.data;
};

export const actionUpdateJob = async (jobId, params) => {
  const result = await axios.call({ url: `${API.job.jobs}/${jobId}`, method: 'PUT', params });
  return result?.data;
};

export const actionDeleteJob = async jobId => {
  const result = await axios.call({ url: `${API.job.jobs}/${jobId}`, method: 'DELETE' });
  return result?.data;
};
