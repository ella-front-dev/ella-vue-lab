<template>
  <section class="ly-contents main-page">
    <div class="cont-block-inner">
      <h1>원하는 일자리를 찾아보세요</h1>
      <p v-if="authStore.isLogin">{{ authStore.user?.userName }}님, 환영해요.</p>
      <p v-else>로그인하면 더 많은 기능을 쓸 수 있어요.</p>
    </div>
  </section>
</template>

<script setup>
import useAuthStore from '@/stores/useAuthStore.js';

const authStore = useAuthStore();
</script>
