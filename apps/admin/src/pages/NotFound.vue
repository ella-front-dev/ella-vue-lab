<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <eds-button variant="secondary" @click="router.push(Path.main)">대시보드로</eds-button>
    </div>
  </section>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';

const router = useRouter();
</script>
