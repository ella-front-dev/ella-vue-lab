<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <router-link :to="home" :class="buttonClassName({ variant: 'secondary' })">처음으로</router-link>
    </div>
  </section>
</template>

<script setup lang="ts">
import { buttonClassName } from '@ella-ds/vue';
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Path from '@/paths/routingPath';

// 연습장 404는 실험 목록으로, 샘플 안 404는 샘플 메인으로
const route = useRoute();
const home = computed(() => (route.meta.lab ? Path.lab.home : Path.main));
</script>
