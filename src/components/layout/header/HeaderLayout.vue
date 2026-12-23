<template>
  <!-- 채용 서비스 샘플 헤더 (common은 로고만): 로고 + 메뉴 + 로그인/로그아웃 -->
  <div class="header-top">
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
        <template v-if="authStore.isLogin">
          <span class="header-members-info">{{ authStore.user?.userName }}</span>
          <eds-button variant="ghost" @click="onLogout">로그아웃</eds-button>
        </template>
        <router-link v-else :to="Path.auth.login" :class="buttonClassName({ variant: 'ghost' })">로그인</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Path, { inBizSample } from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import { actionLogout } from '@/composable/actions/useAuth';
import { EdsButton, buttonClassName } from '@ella-ds/vue';

defineProps({
  pageType: { type: String, required: true },
});

const appTitle = import.meta.env.VITE_APP_TITLE;
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// 지금 주소가 match 중 하나로 시작하면 선택 표시. 공고 등록·기업 홈은 기업 회원만, 그 외에는 로그인 전 기업 화면
const menus = computed(() => [
  { name: '공고 목록', path: Path.job.list, match: [Path.job.list, Path.job.detail] },
  ...(authStore.isCompany
    ? [
      { name: '공고 등록', path: Path.job.regist, match: [Path.job.regist] },
      { name: '기업 홈', path: Path.biz.home, match: [Path.biz.home] },
    ]
    : [{ name: '기업 회원', path: Path.biz.guest, match: [Path.biz.guest] }]),
]);
const isActive = (menu: { match: string[] }) => menu.match.some(p => route.path.startsWith(p));

// 기업 화면에서 로그아웃하면 로그인 전 기업 화면, 그 외에는 메인
const onLogout = async () => {
  const to = inBizSample(route.path) ? Path.biz.guest : Path.main;
  try {
    await actionLogout({ refreshToken: authStore.refreshToken });
  } catch (e) {
    // 서버 실패와 상관없이 화면에서는 로그아웃한다
  }
  authStore.setLogout();
  router.push(to);
};
</script>
