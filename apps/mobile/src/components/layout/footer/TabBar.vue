<template>
  <nav class="tab-bar">
    <ul class="tab-bar-list">
      <li v-for="tab in tabs" :key="tab.name">
        <v-btn
          variant="text"
          class="tab-bar-btn"
          :class="{ on: route.path === tab.to }"
          :prepend-icon="tab.icon"
          stacked
          @click="onTab(tab)"
        >
          {{ tab.name }}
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

// to가 없는 탭은 아직 화면이 없다
const tabs = [
  { name: '홈', icon: 'mdi-home-outline', to: Path.main },
  { name: '채용', icon: 'mdi-briefcase-outline', to: null },
  { name: 'MY', icon: 'mdi-account-outline', to: null },
];

const onTab = tab => (tab.to ? router.push(tab.to) : showPreparing());
</script>
