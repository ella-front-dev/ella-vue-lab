<template>
  <div class="header-top">
    <div class="cont-block-inner">
      <div class="logo">
        <router-link :to="Path.main">{{ appTitle }}</router-link>
      </div>

      <nav v-if="pageType !== 'common'" class="header-menu">
        <ul class="header-menu-list">
          <li v-for="menu in menus" :key="menu.path">
            <router-link :to="menu.path" class="btn-menu-link" :class="{ on: isActive(menu) }">
              {{ menu.name }}
            </router-link>
          </li>
        </ul>
      </nav>

      <div v-if="pageType !== 'common'" class="header-members">
        <template v-if="authStore.isLogin">
          <v-btn v-if="authStore.isCompany" color="primary" :to="Path.job.regist">공고 등록</v-btn>
          <span class="header-members-info">{{ authStore.user?.userName }}</span>
          <v-btn variant="text" @click="onLogout">로그아웃</v-btn>
        </template>
        <v-btn v-else variant="text" :to="Path.auth.login">로그인</v-btn>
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

const props = defineProps({
  pageType: { type: String, required: true },
});

const appTitle = import.meta.env.VITE_APP_TITLE;
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// pageType별 상단 메뉴. match로 시작하는 주소면 선택 표시
const MENUS = {
  main: [{ name: '채용 공고', path: Path.job.list, match: '/job/' }],
  biz: [{ name: '채용 공고', path: Path.job.list, match: '/job/' }],
};
const menus = computed(() => MENUS[props.pageType] ?? MENUS.main);
const isActive = menu => route.path.startsWith(menu.match);

const onLogout = async () => {
  try {
    await actionLogout({ refreshToken: authStore.refreshToken });
  } catch (e) {
    // 서버 실패와 상관없이 화면에서는 로그아웃한다
  }
  authStore.setLogout();
  router.push(Path.main);
};
</script>
