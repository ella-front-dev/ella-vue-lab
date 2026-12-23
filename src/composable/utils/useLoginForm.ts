import { reactive, ref } from 'vue';
import type { AxiosError } from 'axios';
import type { ApiResponse, LoginData } from '@/types';
import { useRoute, useRouter } from 'vue-router';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import { actionLogin, actionSocialLogin } from '@/composable/actions/useAuth';
import { showAlert, showFail } from '@/composable/utils/alertUtil';
import { resetCoachmarkClosed } from '@/features/biz-home/coachmark/coachmark';

// 다른 사이트로 보내지 않도록 앱 안의 경로만 허용한다
export const safeRedirect = (value: unknown): string => (typeof value === 'string' && /^\/(?!\/)/.test(value) ? value : Path.main);

// 개발 모드(MSW)에서만 테스트 계정을 미리 채운다. 운영 빌드에서는 조건이 false라 값이 번들에서 빠진다
const prefill = import.meta.env.MODE === 'dev' && import.meta.env.VITE_USE_MSW !== 'N';

/*
 * 로그인 화면들이 함께 쓰는 폼 상태와 로그인 처리
 * 성공하면 토큰을 저장하고, ?redirect가 있으면 그곳으로 보낸다
 * 없으면 로그인 전 기업 화면에서 로그인한 기업 회원은 기업 홈, 그 외는 샘플 메인으로
 */
export const useLoginForm = () => {
  const route = useRoute();
  const router = useRouter();
  const authStore = useAuthStore();
  const form = reactive(prefill ? { userId: 'biz01', password: 'test1234' } : { userId: '', password: '' });
  const submitting = ref(false);

  const finish = (data: LoginData) => {
    authStore.setLogin(data);
    resetCoachmarkClosed();
    const fromBiz = route.path.startsWith(Path.biz.guest);
    const fallback = fromBiz && authStore.isCompany ? Path.biz.home : Path.main;
    router.replace(route.query.redirect ? safeRedirect(route.query.redirect) : fallback);
  };

  // 요청 한 번을 감싸 중복 제출을 막고 실패 안내를 한곳에서 한다
  const run = async (request: () => Promise<ApiResponse<LoginData> | undefined>) => {
    if (submitting.value) return;
    submitting.value = true;
    try {
      const result = await request();
      if (result?.code !== '0000') {
        showFail(result);
        return;
      }
      finish(result.data as LoginData);
    } catch (e) {
      showFail((e as AxiosError<ApiResponse>).response?.data);
    } finally {
      submitting.value = false;
    }
  };

  const onLogin = async () => {
    if (!form.userId || !form.password) {
      showAlert({ contents: ['아이디와 비밀번호를 입력해 주세요.'] });
      return;
    }
    await run(() => actionLogin({ ...form }));
  };

  const onSocial = (provider: string) => run(() => actionSocialLogin({ provider }));

  return { form, submitting, onLogin, onSocial };
};
