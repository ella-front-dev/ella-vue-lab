<template>
  <section class="ly-contents main-page">
    <div class="cont-block-inner">
      <h1>원하는 일자리를 찾아보세요</h1>
      <p>분야별 채용 공고를 확인할 수 있어요.</p>
      <router-link :to="Path.job.list" :class="buttonClassName({ size: 'lg' })">채용 공고 보기</router-link>
    </div>
  </section>
</template>

<script setup lang="ts">
import { buttonClassName } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
</script>
