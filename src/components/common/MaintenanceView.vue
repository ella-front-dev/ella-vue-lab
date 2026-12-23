<template>
  <eds-app>
    <section class="maintenance">
      <h1>서비스 점검 중</h1>
      <p>{{ message }}</p>
    </section>
  </eds-app>
</template>

<script setup lang="ts">
import { EdsApp } from '@ella-ds/vue';

defineProps({
  message: { type: String, default: '' },
});
</script>
