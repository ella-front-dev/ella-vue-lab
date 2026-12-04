<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <router-link :to="Path.main" :class="buttonClassName({ variant: 'secondary' })">대시보드로</router-link>
    </div>
  </section>
</template>

<script setup>
import { buttonClassName } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';
</script>
