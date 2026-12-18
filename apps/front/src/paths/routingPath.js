// 화면 주소는 이 객체로만 쓴다: router.push({ path: Path.job.detail, query: { jobId } })
// 연습장(Vue Lab): 실험은 / 와 /lab/:slug, 샘플 목록은 /samples
// ATS 샘플 화면은 전부 /samples/ats 아래에 둔다 (main은 ATS 샘플의 첫 화면)
const ATS = '/samples/ats';

const Path = {
  lab: {
    home: '/',
    detail: slug => `/lab/${slug}`,
  },
  samples: '/samples',
  main: ATS,
  auth: {
    login: `${ATS}/auth/login`,
  },
  job: {
    list: `${ATS}/job/list`,
    detail: `${ATS}/job/detail`,
    regist: `${ATS}/job/regist`,
  },
  biz: {
    guest: `${ATS}/biz`,
    home: `${ATS}/biz/home`,
  },
};

export default Path;
