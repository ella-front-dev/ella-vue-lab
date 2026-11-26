// 화면 주소는 이 객체로만 쓴다: router.push({ path: Path.job.detail, query: { jobId } })
const Path = {
  main: '/',
  auth: {
    login: '/auth/login',
  },
  job: {
    list: '/job/list',
    detail: '/job/detail',
    regist: '/job/regist',
  },
  biz: {
    guest: '/biz',
    home: '/biz/home',
  },
};

export default Path;
