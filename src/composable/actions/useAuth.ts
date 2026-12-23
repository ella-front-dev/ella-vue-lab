import axios from '@/api/useAxios';
import API from '@/end-point/end-points';
import type { LoginData, SystemStatus, Tokens } from '@/types';

// 로그인: { userId, password } → { accessToken, refreshToken, user }
export const actionLogin = async (params: { userId: string; password: string }) => {
  const result = await axios.call<LoginData>({ url: API.auth.login, method: 'POST', params });
  return result?.data;
};

// 간편 로그인: { provider } → { accessToken, refreshToken, user }
export const actionSocialLogin = async (params: { provider: string }) => {
  const result = await axios.call<LoginData>({ url: API.auth.socialLogin, method: 'POST', params });
  return result?.data;
};

export const actionLogout = async (params: Partial<Tokens>) => {
  const result = await axios.call({ url: API.auth.logout, method: 'POST', params });
  return result?.data;
};

// 토큰 확인: 0000 유효, AUTH002 만료, AUTH001 무효
export const actionVerifyToken = async (params: { accessToken: string }) => {
  const result = await axios.call({ url: API.auth.verifyToken, method: 'POST', params });
  return result?.data;
};

// 토큰 재발급: { refreshToken } → { accessToken, refreshToken }
export const actionRefreshToken = async (params: { refreshToken: string }) => {
  const result = await axios.call<Tokens>({ url: API.auth.refreshToken, method: 'POST', params });
  return result?.data;
};

// 시스템 상태(점검 여부): 앱 시작 시 호출
export const actionSystemStatus = async () => {
  const result = await axios.call<SystemStatus>({ url: API.auth.systemStatus, method: 'GET' });
  return result?.data;
};
