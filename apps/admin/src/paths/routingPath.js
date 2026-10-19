// 화면 주소는 이 객체로만 쓴다: router.push({ path: Path.auth.login, query: { redirect } })
const Path = {
  main: '/',
  auth: {
    login: '/auth/login',
  },
};

export default Path;
