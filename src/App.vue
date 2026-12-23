<template>
  <maintenance-view v-if="maintenance" :message="maintenance" />
  <lab-layout v-else-if="route.meta.lab">
    <router-view />
  </lab-layout>
  <template v-else>
    <!-- 샘플 화면: 원래 레이아웃 그대로, 위에 연습장으로 돌아가는 한 줄 -->
    <nav class="lab-back" aria-label="연습장">
      <router-link :to="Path.lab.home">← 실험 목록</router-link>
      <lab-theme-switch />
    </nav>
    <page-layout>
      <router-view />
    </page-layout>
  </template>

  <alert-comp />
  <spinner-comp />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import PageLayout from '@/components/layout/PageLayout.vue';
import LabLayout from '@/lab/LabLayout.vue';
import LabThemeSwitch from '@/lab/LabThemeSwitch.vue';
import MaintenanceView from '@/components/common/MaintenanceView.vue';
import AlertComp from '@/components/common/AlertComp.vue';
import SpinnerComp from '@/components/common/SpinnerComp.vue';
import { actionSystemStatus } from '@/composable/actions/useAuth';
import Path from '@/paths/routingPath';

// 라우트 meta.lab이 있으면 연습장 틀, 없으면 샘플 화면(기존 레이아웃)
const route = useRoute();
const maintenance = ref('');

onMounted(async () => {
  try {
    const result = await actionSystemStatus();
    if (result?.data?.maintenance) maintenance.value = result.data.message;
  } catch (e) {
    console.error('[app] 점검 상태 확인 실패', e);
  }
});
</script>
