<template>
  <nav class="aside-menu">
    <ul class="aside-menu-list">
      <li v-for="menu in menus" :key="menu.name">
        <eds-button
          variant="ghost"
          full-width
          class="aside-menu-btn"
          :class="{ on: menu.to && route.path === menu.to }"
          @click="onMenu(menu)"
        >
          <template #prefix><app-icon :path="menu.icon" /></template>
          {{ menu.name }}
        </eds-button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { mdiBriefcaseOutline, mdiViewDashboardOutline } from '@mdi/js';
import { EdsButton } from '@ella-ds/vue';
import AppIcon from '@/components/common/AppIcon.vue';
import Path from '@/paths/routingPath.js';
import { showPreparing } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();

// to가 없는 메뉴는 아직 화면이 없다
const menus = [
  { name: '대시보드', icon: mdiViewDashboardOutline, to: Path.main },
  { name: '공고 관리', icon: mdiBriefcaseOutline, to: null },
];

const onMenu = menu => (menu.to ? router.push(menu.to) : showPreparing());
</script>
