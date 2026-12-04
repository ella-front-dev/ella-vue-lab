<template>
  <section class="ly-contents main-page">
    <div class="cont-block-inner">
      <h1>원하는 일자리를 찾아보세요</h1>
      <p>분야별 채용 공고를 확인할 수 있어요.</p>
      <eds-button variant="primary" size="lg" @click="router.push(Path.job.list)">채용 공고 보기</eds-button>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';

const router = useRouter();
</script>
