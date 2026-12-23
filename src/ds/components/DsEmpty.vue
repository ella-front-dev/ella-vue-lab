<template>
  <div class="ds-empty">
    <div v-if="$slots.icon" class="ds-empty-icon"><slot name="icon" /></div>
    <p class="ds-empty-message"><slot>{{ message }}</slot></p>
  </div>
</template>

<script setup lang="ts">
defineProps({
  message: { type: String, default: '' },
});
</script>

<style>
.ds-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ds-space-2);
  padding: var(--ds-space-8) var(--ds-space-4);
  font-family: var(--ds-font-family);
  text-align: center;
}

.ds-empty-message { margin: 0; font-size: var(--ds-font-size-14); color: var(--ds-text-mute); }
</style>
