<template>
  <!-- 뒤로 가기 + 화면 이름 -->
  <div v-if="pageType === 'common'" class="header-top header-sub">
    <eds-button class="btn-back" variant="ghost" icon-only aria-label="뒤로 가기" @click="goBack">
      <app-icon :path="mdiChevronLeft" size="lg" />
    </eds-button>
    <h1 class="header-title">{{ title }}</h1>
  </div>

  <!-- 로고 + 로그인 정보 -->
  <div v-else class="header-top">
    <div class="logo">
      <router-link :to="Path.main">{{ appTitle }}</router-link>
    </div>
    <div class="header-members">
      <template v-if="authStore.isLogin">
        <span class="header-members-info">{{ authStore.user?.userName }}</span>
        <eds-button class="btn-menu-link" variant="ghost" size="sm" @click="onLogout">로그아웃</eds-button>
      </template>
      <router-link v-else :to="Path.auth.login" class="btn-menu-link" :class="buttonClassName({ variant: 'ghost', size: 'sm' })">로그인</router-link>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { mdiChevronLeft } from '@mdi/js';
import { EdsButton, buttonClassName } from '@ella-ds/vue';
import AppIcon from '@/components/common/AppIcon.vue';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionLogout } from '@/composable/actions/useAuth.js';

defineProps({
  pageType: { type: String, default: 'main' },
  title: { type: String, default: '' },
});

const router = useRouter();
const authStore = useAuthStore();
const appTitle = import.meta.env.VITE_APP_TITLE;

// 앞 화면이 이 앱 안이 아니면(주소를 바로 연 경우) 처음 화면으로
const goBack = () => (window.history.state?.back ? router.back() : router.replace(Path.main));

// 직접 로그아웃은 먼저 로그인 정보를 지운다 → 서버 요청이 실패해도 만료 알림이 뜨지 않는다
const onLogout = async () => {
  const tokens = { accessToken: authStore.accessToken, refreshToken: authStore.refreshToken };
  authStore.setLogout();
  router.replace(Path.main);
  try {
    await actionLogout(tokens);
  } catch (e) {
    console.error('[header] 로그아웃 요청 실패', e);
  }
};
</script>
