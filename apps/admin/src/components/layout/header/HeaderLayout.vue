<template>
  <div class="header-top">
    <div class="logo">
      <router-link :to="Path.main">{{ appTitle }}</router-link>
    </div>
    <h1 class="header-title">{{ title }}</h1>
    <div class="header-members">
      <span class="header-members-info">{{ authStore.user?.userName }}</span>
      <eds-button class="btn-menu-link" variant="ghost" size="sm" @click="onLogout">로그아웃</eds-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionLogout } from '@/composable/actions/useAuth.js';

defineProps({
  title: { type: String, default: '' },
});

const router = useRouter();
const authStore = useAuthStore();
const appTitle = import.meta.env.VITE_APP_TITLE;

// 직접 로그아웃은 먼저 로그인 정보를 지운다 → 서버 요청이 실패해도 만료 알림이 뜨지 않는다
const onLogout = async () => {
  const tokens = { accessToken: authStore.accessToken, refreshToken: authStore.refreshToken };
  authStore.setLogout();
  router.replace(Path.auth.login);
  try {
    await actionLogout(tokens);
  } catch (e) {
    console.error('[header] 로그아웃 요청 실패', e);
  }
};
</script>
