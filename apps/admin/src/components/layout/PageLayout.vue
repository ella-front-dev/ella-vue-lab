<template>
  <eds-app class="wrapper">
    <template v-if="pageType === 'none'">
      <main class="ly-container">
        <slot />
      </main>
    </template>
    <template v-else>
      <header class="header header-admin">
        <header-layout :title="title" />
      </header>
      <div class="ly-body">
        <aside class="aside">
          <aside-layout />
        </aside>
        <main class="ly-container">
          <slot />
        </main>
      </div>
    </template>
  </eds-app>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { EdsApp } from '@ella-ds/vue';
import HeaderLayout from '@/components/layout/header/HeaderLayout.vue';
import AsideLayout from '@/components/layout/aside/AsideLayout.vue';

/*
 * 레이아웃은 이것 하나다. 라우트의 meta.layout.pageType으로 바꾼다
 *  - admin: 위 헤더 + 왼쪽 메뉴 + 본문 (기본)
 *  - none: 헤더·메뉴 없음 (로그인 등)
 */
const route = useRoute();
const pageType = computed(() => route.meta.layout?.pageType ?? 'admin');
const title = computed(() => route.meta.title ?? '');
</script>
