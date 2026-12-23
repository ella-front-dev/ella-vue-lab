<template>
  <eds-app class="lab">
    <header class="lab-top">
      <button
        v-if="withSidebar"
        ref="menuBtn"
        type="button"
        class="lab-menu-btn"
        :aria-expanded="drawerOpen ? 'true' : 'false'"
        aria-controls="lab-sidebar"
        @click="drawerOpen ? closeDrawer(true) : openDrawer()"
      >
        메뉴
      </button>
      <router-link :to="Path.lab.home" class="lab-logo">
        <span class="lab-logo-mark" aria-hidden="true" />
        Vue Lab
      </router-link>
      <nav class="lab-tabs" aria-label="연습장">
        <router-link
          v-for="tab in tabs"
          :key="tab.to"
          :to="tab.to"
          class="lab-tab"
          :class="{ 'is-current': tab.current }"
          :aria-current="tab.current ? 'page' : undefined"
        >
          {{ tab.name }}
        </router-link>
      </nav>
      <lab-theme-switch class="lab-top-theme" />
    </header>

    <div class="lab-body" :class="{ 'has-sidebar': withSidebar }">
      <aside v-if="withSidebar" id="lab-sidebar" ref="sidebar" class="lab-sidebar" :class="{ 'is-open': drawerOpen }" aria-label="실험 목록">
        <section v-for="category in categories" :key="category" class="lab-side-group">
          <h2 class="lab-side-title">{{ category }}</h2>
          <ul>
            <li v-for="item in byCategory(category)" :key="item.slug">
              <router-link
                :to="Path.lab.detail(item.slug)"
                class="lab-side-link"
                :class="{ 'is-current': currentSlug === item.slug }"
                :aria-current="currentSlug === item.slug ? 'page' : undefined"
              >
                {{ item.title }}
              </router-link>
            </li>
          </ul>
        </section>
        <p v-if="!experiments.length" class="lab-muted">아직 기록이 없습니다</p>
      </aside>
      <main class="lab-main">
        <slot />
      </main>
    </div>
  </eds-app>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { EdsApp } from '@ella-ds/vue';
import LabThemeSwitch from '@/lab/LabThemeSwitch.vue';
import Path from '@/paths/routingPath';
import { categories, experiments } from '@/lab/experiments';

/*
 * 연습장 공통 틀: 상단 바(로고, 실험·샘플 탭) + 실험 화면에서는 왼쪽 실험 목록
 * 768px 미만에서는 사이드바를 숨기고 메뉴 버튼이 드로어로 연다
 */
const route = useRoute();
const drawerOpen = ref(false);
const menuBtn = ref<HTMLButtonElement | null>(null);
const sidebar = ref<HTMLElement | null>(null);

// 드로어: 열면 목록 첫 링크로 초점, 버튼·Esc로 닫으면 메뉴 버튼으로 초점을 돌려준다
const openDrawer = async () => {
  drawerOpen.value = true;
  await nextTick();
  sidebar.value?.querySelector('a')?.focus();
};
const closeDrawer = (returnFocus = false) => {
  if (!drawerOpen.value) return;
  drawerOpen.value = false;
  if (returnFocus) menuBtn.value?.focus();
};
const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeDrawer(true);
};
// 화면이 768px 이상으로 넓어지면 드로어 상태를 닫아 둔다 (PC 사이드바는 항상 보임)
let wide: MediaQueryList | null = null;
const onWide = (e: MediaQueryListEvent) => e.matches && closeDrawer();
onMounted(() => {
  document.addEventListener('keydown', onKeydown);
  wide = window.matchMedia?.('(min-width: 768px)') ?? null;
  wide?.addEventListener?.('change', onWide);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  wide?.removeEventListener?.('change', onWide);
});
watch(() => route.fullPath, () => closeDrawer());

// 샘플은 연습장 틀 밖(원래 레이아웃)이라 샘플 탭은 바로 샘플 메인으로 간다
const withSidebar = computed(() => route.meta.lab === 'experiment');
const tabs = computed(() => [
  { name: '실험', to: Path.lab.home, current: route.meta.lab === 'experiment' },
  { name: '샘플', to: Path.main, current: false },
]);
const currentSlug = computed(() => route.params.slug ?? null);
const byCategory = (category: string) => experiments.filter(e => e.category === category);
</script>
