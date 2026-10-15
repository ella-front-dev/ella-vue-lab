<template>
  <section class="main-page">
    <h1>원하는 일자리를 찾아보세요</h1>
    <p>분야별 채용 공고를 확인할 수 있어요.</p>
    <v-btn color="primary" size="large" :to="Path.job.list">채용 공고 보기</v-btn>
  </section>
</template>

<script setup>
import Path from '@/paths/routingPath.js';
</script>
