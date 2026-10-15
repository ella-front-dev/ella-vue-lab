const PREFIX = import.meta.env.VITE_JOB_PREFIX;

// 기업 회원 홈. 재등록은 `${jobs}/{jobId}/repost`, 즉시 게재는 `${jobs}/{jobId}/publish`
const biz = {
  company: '/v1/biz/company',
  summary: '/v1/biz/summary',
  jobs: '/v1/biz/jobs',
  drafts: '/v1/biz/drafts',
  resumes: '/v1/biz/resumes',
  recommendTalents: '/v1/biz/talents/recommend',
};

Object.keys(biz).forEach(key => {
  biz[key] = `${PREFIX}${biz[key]}`;
});

export default biz;
