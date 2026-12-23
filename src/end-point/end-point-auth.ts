const PREFIX = import.meta.env.VITE_AUTH_PREFIX;

const auth = {
  login: '/v1/login',
  socialLogin: '/v1/login/social',
  logout: '/v1/logout',
  verifyToken: '/v1/token/verify',
  refreshToken: '/v1/token/refresh',
  systemStatus: '/v1/system/status',
};

(Object.keys(auth) as (keyof typeof auth)[]).forEach(key => {
  auth[key] = `${PREFIX}${auth[key]}`;
});

export default auth;
