<template>
  <eds-app class="wrapper">
    <header v-if="pageType !== 'none'" class="header" :class="`header-${pageType}`">
      <header-layout :page-type="pageType" />
    </header>
    <main class="ly-container">
      <slot />
    </main>
    <footer v-if="pageType !== 'none'" class="footer">
      <footer-layout />
    </footer>
  </eds-app>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { EdsApp } from '@ella-ds/vue';
import HeaderLayout from '@/components/layout/header/HeaderLayout.vue';
import FooterLayout from '@/components/layout/footer/FooterLayout.vue';

/*
 * 레이아웃은 이것 하나다. 라우트의 meta.layout.pageType으로 헤더 종류만 바꾼다
 *  - main: 채용 공고 샘플 (공고 목록·등록, 로그인/로그아웃)
 *  - biz: 기업 홈 샘플 (로고 + 로그아웃)
 *  - common: 로고만 (로그인 등)
 *  - none: 헤더·푸터 없음
 */
const route = useRoute();
const pageType = computed(() => route.meta.layout?.pageType ?? 'main');
</script>
