<template>
  <section class="ly-contents not-found">
    <div class="cont-block-inner">
      <h1>페이지를 찾을 수 없어요</h1>
      <router-link :to="Path.lab.home" :class="buttonClassName({ variant: 'secondary' })">처음으로</router-link>
    </div>
  </section>
</template>

<script setup>
import { buttonClassName } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';
</script>
