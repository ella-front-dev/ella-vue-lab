<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <v-btn variant="tonal" :to="Path.main">대시보드로</v-btn>
    </div>
  </section>
</template>

<script setup>
import Path from '@/paths/routingPath.js';
</script>
