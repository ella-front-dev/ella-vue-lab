<template>
  <!-- 기업 홈 샘플: 로고 + 로그아웃 -->
  <div v-if="pageType === 'biz'" class="header-bottom">
    <div class="header-bottom-inner biz-header-inner">
      <div class="logo">
        <router-link :to="Path.biz.home">{{ appTitle }}</router-link>
      </div>

      <div v-if="authStore.isLogin" class="header-bottom-utils">
        <span class="header-members-info">{{ authStore.user?.userName }}</span>
        <eds-button variant="ghost" @click="onLogout(Path.biz.guest)">로그아웃</eds-button>
      </div>
    </div>
  </div>

  <!-- 채용 공고 샘플(common은 로고만): 로고 + 메뉴 + 로그인/로그아웃 -->
  <div v-else class="header-top">
    <div class="cont-block-inner">
      <div class="logo">
        <router-link :to="logoTo">{{ appTitle }}</router-link>
      </div>

      <nav v-if="pageType !== 'common'" class="header-menu">
        <ul class="header-menu-list">
          <li v-for="menu in MENUS" :key="menu.name">
            <router-link :to="menu.path" class="btn-menu-link" :class="{ on: isActive(menu) }">
              {{ menu.name }}
            </router-link>
          </li>
        </ul>
      </nav>

      <div v-if="pageType !== 'common'" class="header-members">
        <template v-if="authStore.isLogin">
          <span class="header-members-info">{{ authStore.user?.userName }}</span>
          <eds-button variant="ghost" @click="onLogout(Path.main)">로그아웃</eds-button>
        </template>
        <router-link v-else :to="Path.auth.login" :class="buttonClassName({ variant: 'ghost' })">로그인</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionLogout } from '@/composable/actions/useAuth.js';
import { EdsButton, buttonClassName } from '@ella-ds/vue';

defineProps({
  pageType: { type: String, required: true },
});

const appTitle = import.meta.env.VITE_APP_TITLE;
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// 채용 공고 샘플의 메뉴. 지금 주소가 path로 시작하면 선택 표시
const MENUS = [
  { name: '공고 목록', path: Path.job.list },
  { name: '공고 등록', path: Path.job.regist },
];
const isActive = menu => route.path.startsWith(menu.path);

// 로고만 있는 화면(로그인·404 등)은 지금 있는 샘플의 첫 화면으로
const logoTo = computed(() => (route.path.startsWith(Path.biz.guest) ? Path.biz.guest : Path.main));

const onLogout = async to => {
  try {
    await actionLogout({ refreshToken: authStore.refreshToken });
  } catch (e) {
    // 서버 실패와 상관없이 화면에서는 로그아웃한다
  }
  authStore.setLogout();
  router.push(to);
};
</script>
