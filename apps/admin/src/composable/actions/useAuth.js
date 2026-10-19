import axios from '@/api/useAxios.js';
import API from '@/end-point/end-points.js';

// 로그인: { userId, password } → { accessToken, refreshToken, user }
export const actionLogin = async params => {
  const result = await axios.call({ url: API.auth.login, method: 'POST', params });
  return result?.data;
};

export const actionLogout = async params => {
  const result = await axios.call({ url: API.auth.logout, method: 'POST', params });
  return result?.data;
};

// 토큰 확인: 0000 유효, AUTH002 만료, AUTH001 무효
export const actionVerifyToken = async params => {
  const result = await axios.call({ url: API.auth.verifyToken, method: 'POST', params });
  return result?.data;
};

// 토큰 재발급: { refreshToken } → { accessToken, refreshToken }
export const actionRefreshToken = async params => {
  const result = await axios.call({ url: API.auth.refreshToken, method: 'POST', params });
  return result?.data;
};

// 시스템 상태(점검 여부): 앱 시작 시 호출
export const actionSystemStatus = async () => {
  const result = await axios.call({ url: API.auth.systemStatus, method: 'GET' });
  return result?.data;
};
