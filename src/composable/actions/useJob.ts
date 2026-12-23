import axios from '@/api/useAxios';
import API from '@/end-point/end-points';
import type { Category, Job, JobForm, JobListData, ListData } from '@/types';

// 채용 공고 목록: { page, size, keyword, categoryCode } → { list, totalCount }
export const actionJobList = async (params: { page?: number; size?: number; keyword?: string; categoryCode?: string }) => {
  const result = await axios.call<JobListData>({ url: API.job.jobs, method: 'GET', params });
  return result?.data;
};

// 채용 공고 상세. 수정 화면에서는 { edit: 'Y' }로 조회수를 올리지 않는다
export const actionJobDetail = async (jobId: number | string, params?: { edit?: 'Y' }) => {
  const result = await axios.call<Job>({ url: `${API.job.jobs}/${jobId}`, method: 'GET', params });
  return result?.data;
};

// 직무 분류 목록 → { list: [{ categoryCode, categoryName }] }
export const actionCategoryList = async () => {
  const result = await axios.call<ListData<Category>>({ url: API.job.categories, method: 'GET' });
  return result?.data;
};

// 등록·수정·삭제: 기업 회원만
export const actionInsertJob = async (params: JobForm) => {
  const result = await axios.call<Job>({ url: API.job.jobs, method: 'POST', params });
  return result?.data;
};

export const actionUpdateJob = async (jobId: number | string, params: JobForm) => {
  const result = await axios.call<Job>({ url: `${API.job.jobs}/${jobId}`, method: 'PUT', params });
  return result?.data;
};

export const actionDeleteJob = async (jobId: number | string) => {
  const result = await axios.call({ url: `${API.job.jobs}/${jobId}`, method: 'DELETE' });
  return result?.data;
};
