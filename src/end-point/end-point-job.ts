const PREFIX = import.meta.env.VITE_JOB_PREFIX;

// 상세·수정·삭제는 `${jobs}/{jobId}`
const job = {
  jobs: '/v1/jobs',
  categories: '/v1/categories',
};

(Object.keys(job) as (keyof typeof job)[]).forEach(key => {
  job[key] = `${PREFIX}${job[key]}`;
});

export default job;
