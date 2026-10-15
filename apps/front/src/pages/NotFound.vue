<template>
  <section class="not-found">
    <h1>페이지를 찾을 수 없어요</h1>
    <v-btn variant="tonal" :to="Path.main">처음으로</v-btn>
  </section>
</template>

<script setup>
import Path from '@/paths/routingPath.js';
</script>
