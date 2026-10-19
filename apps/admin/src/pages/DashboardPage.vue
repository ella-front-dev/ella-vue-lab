<template>
  <section class="ly-contents dashboard-page">
    <div class="cont-block-inner">
      <h1>대시보드</h1>
      <p>{{ authStore.user?.userName }}님, 환영해요. 관리 기능은 차례로 추가할 예정이에요.</p>
    </div>
  </section>
</template>

<script setup>
import useAuthStore from '@/stores/useAuthStore.js';

const authStore = useAuthStore();
</script>
