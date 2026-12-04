<template>
  <nav class="tab-bar">
    <ul class="tab-bar-list">
      <li v-for="tab in tabs" :key="tab.name">
        <eds-button
          variant="ghost"
          class="tab-bar-btn"
          :class="{ on: route.path === tab.to }"
          @click="onTab(tab)"
        >
          <template #prefix><app-icon :path="tab.icon" size="lg" /></template>
          {{ tab.name }}
        </eds-button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { mdiAccountOutline, mdiBriefcaseOutline, mdiHomeOutline } from '@mdi/js';
import { EdsButton } from '@ella-ds/vue';
import AppIcon from '@/components/common/AppIcon.vue';
import Path from '@/paths/routingPath.js';
import { showPreparing } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();

// to가 없는 탭은 아직 화면이 없다
const tabs = [
  { name: '홈', icon: mdiHomeOutline, to: Path.main },
  { name: '채용', icon: mdiBriefcaseOutline, to: null },
  { name: 'MY', icon: mdiAccountOutline, to: null },
];

const onTab = tab => (tab.to ? router.push(tab.to) : showPreparing());
</script>
