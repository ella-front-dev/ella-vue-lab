<template>
  <maintenance-view v-if="maintenance" :message="maintenance" />
  <page-layout v-else>
    <router-view />
  </page-layout>

  <alert-comp />
  <spinner-comp />
</template>

<script setup>
import { onMounted, ref } from 'vue';
import PageLayout from '@/components/layout/PageLayout.vue';
import MaintenanceView from '@/components/common/MaintenanceView.vue';
import AlertComp from '@/components/common/AlertComp.vue';
import SpinnerComp from '@/components/common/SpinnerComp.vue';
import { actionSystemStatus } from '@/composable/actions/useAuth.js';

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
