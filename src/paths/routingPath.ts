// 화면 주소는 이 객체로만 쓴다: router.push({ path: Path.job.detail, query: { jobId } })
// 연습장(Vue Lab): 실험은 / 와 /lab/:slug
// 샘플은 채용 서비스 하나다: /samples(메인) 아래에 로그인·공고(/samples/jobs)·기업 화면(/samples/biz)
const SAMPLE = '/samples';
const JOBS = `${SAMPLE}/jobs`;
const BIZ = `${SAMPLE}/biz`;

const Path = {
  lab: {
    home: '/',
    detail: (slug: string) => `/lab/${slug}`,
  },
  main: SAMPLE,
  auth: {
    login: `${SAMPLE}/login`,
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

// 기업 화면(/samples/biz와 그 아래) 주소인지. 로그인 화면 선택(기업 화면은 로그인 전 기업 화면의 폼)과 권한 없음 처리가 같이 쓴다
export const inBizSample = (path: string): boolean => path === Path.biz.guest || path.startsWith(`${Path.biz.guest}/`);

export default Path;
