import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, HttpMethod } from '@/types';
import useAuthStore from '@/stores/useAuthStore';
import { showAlert } from '@/composable/utils/alertUtil';
import API from '@/end-point/end-points';
import Path from '@/paths/routingPath';
import { retryRequest } from '@/api/retry';

/*
 * API 호출은 모두 이 파일을 거친다
 * - 요청: 로그인 상태면 Authorization: Bearer {accessToken}
 * - 응답: HTTP 401 + code AUTH002(토큰 만료)이면 리프레시 토큰으로 한 번 재발급하고 원래 요청을 다시 보낸다
 *         재발급도 실패하면 로그아웃 → 알림 → 로그인 화면
 */
const instance = axios.create({
  timeout: 30000,
});

instance.interceptors.request.use(config => {
  const authStore = useAuthStore();
  if (authStore.isLogin && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${authStore.accessToken}`;
  }
  return config;
});

// 재발급 요청이 동시에 여러 번 나가지 않게 하나를 공유한다
let refreshing: Promise<void> | null = null;

const refreshToken = async () => {
  const authStore = useAuthStore();
  // 인터셉터를 다시 타지 않게 기본 axios로 보내되, 응답이 없을 때 멈추지 않게 timeout을 준다
  const res = await axios.post(
    API.auth.refreshToken,
    { refreshToken: authStore.refreshToken },
    { timeout: 10000 },
  );
  if (res.data?.code !== '0000') throw new Error(res.data?.msg);
  authStore.setTokens(res.data.data);
};

// 401이 동시에 여러 개 와도 알림·화면 이동은 한 번만
let expiring: Promise<void> | null = null;

const expireSession = () => {
  expiring ??= (async () => {
    useAuthStore().setLogout();
    await showAlert({ contents: ['로그인 정보가 만료되었어요. 다시 로그인해 주세요.'] });
    const { default: router } = await import('@/routes/index');
    await router.push({ path: Path.auth.login, query: { redirect: router.currentRoute.value.fullPath } });
  })().finally(() => (expiring = null));
  return expiring;
};

instance.interceptors.response.use(
  response => response,
  async (error: AxiosError<ApiResponse>) => {
    // 재발급 뒤 다시 보낸 요청인지 표시한다
    const { response } = error;
    const config = error.config as InternalAxiosRequestConfig & { retried?: boolean };
    if (axios.isCancel(error)) return Promise.reject(error);
    // 401이 아니면 일시적인 문제(네트워크·429·502~504)만 GET에 한해 다시 시도한다
    if (response?.status !== 401) return retryRequest(instance, error);

    const authStore = useAuthStore();
    if (response.data?.code === 'AUTH002' && authStore.refreshToken && !config.retried) {
      try {
        refreshing ??= refreshToken().finally(() => (refreshing = null));
        await refreshing;
        config.retried = true;
        config.headers.Authorization = `Bearer ${authStore.accessToken}`;
        return instance(config);
      } catch (e) {
        // 재발급 실패 → 아래에서 로그아웃
      }
    }
    await expireSession();
    return Promise.reject(error);
  },
);

export default {
  /**
   * GET·DELETE는 params를 쿼리로, POST·PUT은 본문으로 보낸다
   * 응답 본문은 { code, msg, data } (T는 data의 타입)
   */
  call<T = unknown>({ url, method, params, signal }: { url: string; method: HttpMethod; params?: object; signal?: AbortSignal }): Promise<AxiosResponse<ApiResponse<T>>> {
    const m = method.toUpperCase();
    if (m === 'GET' || m === 'DELETE') {
      return instance.request({ url, method: m, params, signal });
    }
    return instance.request({ url, method: m, data: params, signal });
  },
};
