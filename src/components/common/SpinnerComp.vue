<template>
  <eds-overlay :open="commonStore.isLoading" persistent>
    <eds-spinner size="lg" />
  </eds-overlay>
</template>

<script setup lang="ts">
import { EdsOverlay, EdsSpinner } from '@ella-ds/vue';
import useCommonStore from '@/stores/useCommonStore';

// 앱 전체에 하나만 둔다. 켜고 끄는 방법은 useCommonStore().setLoading(true/false)
const commonStore = useCommonStore();
</script>
