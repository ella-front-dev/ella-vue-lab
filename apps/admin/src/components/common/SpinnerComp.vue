<template>
  <v-overlay :model-value="commonStore.isLoading" persistent class="loading-overlay align-center justify-center">
    <v-progress-circular indeterminate color="primary" />
  </v-overlay>
</template>

<script setup>
import useCommonStore from '@/stores/useCommonStore.js';

// 앱 전체에 하나만 둔다. 켜고 끄는 방법은 useCommonStore().setLoading(true/false)
const commonStore = useCommonStore();
</script>
