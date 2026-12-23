import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { LoginData, Tokens, User } from '@/types';

// 로그인 정보. localStorage에 저장해 새로고침해도 유지한다
const useAuthStore = defineStore(
  'auth',
  () => {
    const accessToken = ref('');
    const refreshToken = ref('');
    const user = ref<User | null>(null);

    const isLogin = computed(() => !!accessToken.value);
    const isCompany = computed(() => user.value?.memberType === 'COMPANY');

    const setTokens = (tokens: Tokens) => {
      accessToken.value = tokens.accessToken;
      refreshToken.value = tokens.refreshToken;
    };

    const setLogin = (data: LoginData) => {
      setTokens(data);
      user.value = data.user;
    };

    const setLogout = () => {
      accessToken.value = '';
      refreshToken.value = '';
      user.value = null;
    };

    return { accessToken, refreshToken, user, isLogin, isCompany, setTokens, setLogin, setLogout };
  },
  { persist: true },
);

export default useAuthStore;
