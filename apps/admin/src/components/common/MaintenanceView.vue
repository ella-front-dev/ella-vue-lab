<template>
  <v-app>
    <section class="maintenance">
      <h1>서비스 점검 중</h1>
      <p>{{ message }}</p>
    </section>
  </v-app>
</template>

<script setup>
defineProps({
  message: { type: String, default: '' },
});
</script>
