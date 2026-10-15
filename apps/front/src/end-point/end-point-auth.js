const PREFIX = import.meta.env.VITE_AUTH_PREFIX;

const auth = {
  login: '/v1/login',
  logout: '/v1/logout',
  verifyToken: '/v1/token/verify',
  refreshToken: '/v1/token/refresh',
  systemStatus: '/v1/system/status',
};

Object.keys(auth).forEach(key => {
  auth[key] = `${PREFIX}${auth[key]}`;
});

export default auth;
