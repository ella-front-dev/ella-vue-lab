<template>
  <div class="footer-inner">
    <div class="cont-block-inner">
      <p class="copyright">© {{ year }} {{ appTitle }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const appTitle = import.meta.env.VITE_APP_TITLE;
const year = new Date().getFullYear();
</script>
