<template>
  <nav class="aside-menu">
    <ul class="aside-menu-list">
      <li v-for="menu in menus" :key="menu.name">
        <v-btn
          variant="text"
          block
          class="aside-menu-btn"
          :class="{ on: menu.to && route.path === menu.to }"
          :prepend-icon="menu.icon"
          @click="onMenu(menu)"
        >
          {{ menu.name }}
        </v-btn>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import { showPreparing } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();

// to가 없는 메뉴는 아직 화면이 없다
const menus = [
  { name: '대시보드', icon: 'mdi-view-dashboard-outline', to: Path.main },
  { name: '공고 관리', icon: 'mdi-briefcase-outline', to: null },
];

const onMenu = menu => (menu.to ? router.push(menu.to) : showPreparing());
</script>
