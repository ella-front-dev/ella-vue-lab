<template>
  <eds-app class="wrapper">
    <header v-if="pageType !== 'none'" class="header" :class="`header-${pageType}`">
      <header-layout :page-type="pageType" :title="title" />
    </header>
    <main class="ly-container">
      <slot />
    </main>
    <footer v-if="pageType === 'main'" class="footer">
      <tab-bar />
    </footer>
  </eds-app>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { EdsApp } from '@ella-ds/vue';
import HeaderLayout from '@/components/layout/header/HeaderLayout.vue';
import TabBar from '@/components/layout/footer/TabBar.vue';

/*
 * 레이아웃은 이것 하나다. 라우트의 meta.layout.pageType으로 머리·아래 영역만 바꾼다
 *  - main: 로고 헤더 + 아래 탭 (기본)
 *  - common: 뒤로 가기 + 화면 이름 헤더 (로그인 등), 아래 탭 없음
 *  - none: 헤더·아래 탭 없음
 */
const route = useRoute();
const pageType = computed(() => route.meta.layout?.pageType ?? 'main');
const title = computed(() => route.meta.title ?? '');
</script>
