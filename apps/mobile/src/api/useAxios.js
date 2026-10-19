import axios from 'axios';
import useAuthStore from '@/stores/useAuthStore.js';
import { showAlert } from '@/composable/utils/alertUtil.js';
import API from '@/end-point/end-points.js';
import Path from '@/paths/routingPath.js';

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
let refreshing = null;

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
let expiring = null;

const expireSession = () => {
  expiring ??= (async () => {
    useAuthStore().setLogout();
    await showAlert({ contents: ['로그인 정보가 만료되었어요. 다시 로그인해 주세요.'] });
    const { default: router } = await import('@/routes/index.js');
    const current = router.currentRoute.value;
    // 이미 로그인 화면이면 돌아올 곳이 로그인 화면이 되지 않게 그대로 둔다
    if (current.path === Path.auth.login) return;
    await router.push({ path: Path.auth.login, query: { redirect: current.fullPath } });
  })().finally(() => (expiring = null));
  return expiring;
};

instance.interceptors.response.use(
  response => response,
  async error => {
    const { config, response } = error;
    if (axios.isCancel(error) || response?.status !== 401) return Promise.reject(error);
    // 로그인 확인·재발급 요청의 실패는 부른 쪽(라우터 가드)이 처리한다
    if ([API.auth.verifyToken, API.auth.refreshToken].includes(config.url)) return Promise.reject(error);

    // 로그인 상태가 아니면(직접 로그아웃한 뒤, 로그인 전) 만료 처리를 하지 않는다
    const authStore = useAuthStore();
    if (!authStore.isLogin) return Promise.reject(error);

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
   * @param {{ url: string, method: 'GET'|'POST'|'PUT'|'DELETE', params?: object, signal?: AbortSignal }} options
   * GET·DELETE는 params를 쿼리로, POST·PUT은 본문으로 보낸다
   */
  call({ url, method, params, signal }) {
    const m = method.toUpperCase();
    if (m === 'GET' || m === 'DELETE') {
      return instance.request({ url, method: m, params, signal });
    }
    return instance.request({ url, method: m, data: params, signal });
  },
};
