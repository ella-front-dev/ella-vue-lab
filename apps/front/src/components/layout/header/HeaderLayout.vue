<template>
  <!-- 기업 회원: 한 줄 헤더 (로고 + 메뉴 + 버튼) -->
  <div v-if="pageType === 'biz'" class="header-bottom">
    <div class="header-bottom-inner biz-header-inner">
      <div class="logo">
        <router-link :to="Path.biz.home">{{ appTitle }}</router-link>
      </div>

      <nav class="header-menu header-menu-bar">
        <ul class="header-menu-list">
          <li v-for="menu in BIZ_MENUS" :key="menu.key">
            <ds-menu v-if="menu.children" :label="menu.name" :items="menu.children" @select="onBizMenu" />
            <v-btn v-else variant="text" class="btn-menu-link" :class="{ on: isActive(menu) }" @click="onBizMenu(menu)">
              {{ menu.name }}
            </v-btn>
          </li>
        </ul>
      </nav>

      <div v-if="authStore.isLogin" class="header-bottom-utils">
        <v-btn class="btn _primary _size40 _round" variant="flat" prepend-icon="mdi-pencil-outline" :to="Path.job.regist">
          공고 등록
        </v-btn>
        <v-btn
          class="btn _secondary _size40 _round"
          variant="flat"
          prepend-icon="mdi-clipboard-text-outline"
          @click="showPreparing"
        >
          상품 안내
        </v-btn>
        <ds-menu :label="authStore.user?.userName ?? ''" :items="BIZ_USER_MENU" align="end" @select="onUserMenu" />
      </div>
    </div>
  </div>

  <!-- 그 밖: 로고 + 메뉴 + 로그인 정보 -->
  <div v-else class="header-top">
    <div class="cont-block-inner">
      <div class="logo">
        <router-link :to="Path.main">{{ appTitle }}</router-link>
      </div>

      <nav v-if="pageType !== 'common'" class="header-menu">
        <ul class="header-menu-list">
          <li v-for="menu in menus" :key="menu.name">
            <router-link :to="menu.path" class="btn-menu-link" :class="{ on: isActive(menu) }">
              {{ menu.name }}
            </router-link>
          </li>
        </ul>
      </nav>

      <div v-if="pageType !== 'common'" class="header-members">
        <ds-menu
          v-if="!authStore.isLogin"
          label="회원 서비스"
          :items="MEMBER_SERVICE_MENU"
          align="end"
          @select="onMemberService"
        />
        <template v-if="authStore.isLogin">
          <v-btn v-if="authStore.isCompany" class="btn _primary _size40" variant="flat" :to="Path.job.regist">
            공고 등록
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
import { DsMenu } from '@ds';
import { goMenu } from '@/composable/utils/biz-home/navGuard.js';
import { BIZ_MENUS, BIZ_USER_MENU, MEMBER_SERVICE_MENU } from '@/composable/utils/biz-gnb.js';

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
};
// 기업 회원은 일반 헤더에서도 기업 홈으로 갈 수 있게
const menus = computed(() => {
  const main = MENUS[props.pageType] ?? MENUS.main;
  return authStore.isCompany ? [...main, { name: '기업 홈', path: Path.biz.home, match: Path.biz.home }] : main;
});
const isActive = menu => !!menu.match && route.path.startsWith(menu.match);

// 기업 서비스 메뉴: 미로그인이면 로그인 후 원래 화면으로, 없는 화면이면 "준비 중"
const onBizMenu = menu => goMenu(router, { from: 'BIZ_GNB', service: 'BIZ', target: menu.target }, authStore.isLogin);
const onUserMenu = item => (item.action === 'logout' ? onLogout() : onBizMenu(item));
const onMemberService = item =>
  goMenu(router, { from: 'MAIN_HEADER', service: item.service, isHome: item.isHome, target: item.target }, authStore.isLogin);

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
