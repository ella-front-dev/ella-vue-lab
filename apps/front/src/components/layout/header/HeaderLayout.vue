<template>
  <div class="header-top">
    <div class="cont-block-inner">
      <div class="logo">
        <router-link :to="Path.main">{{ appTitle }}</router-link>
      </div>

      <nav v-if="pageType !== 'common'" class="header-menu">
        <ul class="header-menu-list">
          <li v-for="menu in menus" :key="menu.name">
            <router-link v-if="menu.path" :to="menu.path" class="btn-menu-link" :class="{ on: isActive(menu) }">
              {{ menu.name }}
            </router-link>
            <button v-else type="button" class="btn-menu-link" @click="showPreparing">{{ menu.name }}</button>
          </li>
        </ul>
      </nav>

      <div v-if="pageType !== 'common'" class="header-members">
        <template v-if="authStore.isLogin">
          <v-btn v-if="authStore.isCompany" color="primary" prepend-icon="mdi-pencil-outline" :to="Path.job.regist">
            공고 등록
          </v-btn>
          <v-btn
            v-if="pageType === 'biz'"
            color="primary"
            variant="outlined"
            prepend-icon="mdi-clipboard-text-outline"
            @click="showPreparing"
          >
            상품 안내
          </v-btn>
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
import { showPreparing } from '@/composable/utils/alertUtil.js';

const props = defineProps({
  pageType: { type: String, required: true },
});

const appTitle = import.meta.env.VITE_APP_TITLE;
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

/*
 * pageType별 상단 메뉴. match로 시작하는 주소면 선택 표시
 * path가 없는 메뉴는 아직 화면이 없어 "준비 중" 알림을 띄운다
 */
const MENUS = {
  main: [{ name: '채용 공고', path: Path.job.list, match: '/job/' }],
  biz: [
    { name: '홈', path: Path.biz.home, match: Path.biz.home },
    { name: '공고 관리' },
    { name: '인재 검색' },
    { name: '상품 관리' },
    { name: '결제 내역' },
  ],
};
// 기업 회원은 일반 헤더에서도 기업 홈으로 갈 수 있게
const menus = computed(() => {
  if (props.pageType === 'biz') return MENUS.biz;
  const main = MENUS[props.pageType] ?? MENUS.main;
  return authStore.isCompany ? [...main, { name: '기업 홈', path: Path.biz.home, match: Path.biz.home }] : main;
});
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
