<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <router-link :to="home" :class="buttonClassName({ variant: 'secondary' })">처음으로</router-link>
    </div>
  </section>
</template>

<script setup>
import { buttonClassName } from '@ella-ds/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Path from '@/paths/routingPath.js';

// 연습장 404는 실험 목록으로, 샘플 안 404는 그 샘플의 첫 화면으로
const route = useRoute();
const home = computed(() => {
  if (route.meta.lab) return Path.lab.home;
  return route.path.startsWith(`${Path.biz.guest}/`) ? Path.biz.guest : Path.main;
});
</script>
