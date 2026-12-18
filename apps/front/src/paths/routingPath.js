// 화면 주소는 이 객체로만 쓴다: router.push({ path: Path.job.detail, query: { jobId } })
// 연습장(Vue Lab): 실험은 / 와 /lab/:slug, 샘플 목록은 /samples
// 샘플은 두 개다. 채용 공고 샘플은 /samples/jobs (main이 첫 화면), 기업 홈 샘플은 /samples/biz
const JOBS = '/samples/jobs';
const BIZ = '/samples/biz';

const Path = {
  lab: {
    home: '/',
    detail: slug => `/lab/${slug}`,
  },
  samples: '/samples',
  main: JOBS,
  auth: {
    login: `${JOBS}/login`,
  },
  job: {
    list: `${JOBS}/list`,
    detail: `${JOBS}/detail`,
    regist: `${JOBS}/regist`,
  },
  biz: {
    guest: BIZ,
    home: `${BIZ}/home`,
  },
};

// 기업 홈 샘플(/samples/biz와 그 아래) 주소인지. 헤더 로고·404·로그인 화면 선택이 같이 쓴다
export const inBizSample = path => path === Path.biz.guest || path.startsWith(`${Path.biz.guest}/`);

export default Path;
