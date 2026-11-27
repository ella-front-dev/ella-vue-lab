<template>
  <span class="ds-chip" :class="[`is-${tone}`, `is-${size}`]"><slot /></span>
</template>

<script setup>
defineProps({
  // primary: 강조 표시, neutral: 일반 정보
  tone: { type: String, default: 'primary', validator: (v) => ['primary', 'neutral'].includes(v) },
  size: { type: String, default: 'sm', validator: (v) => ['sm', 'md'].includes(v) },
});
</script>

<style>
.ds-chip {
  display: inline-flex;
  align-items: center;
  border: 1px solid transparent;
  border-radius: var(--ds-radius-pill);
  font-family: var(--ds-font-family);
  font-weight: var(--ds-font-weight-semibold);
  white-space: nowrap;
}

.ds-chip.is-sm { padding: 0 var(--ds-space-2); font-size: var(--ds-font-size-12); line-height: 20px; }
.ds-chip.is-md { padding: 0 var(--ds-space-3); font-size: var(--ds-font-size-13); line-height: 26px; }

.ds-chip.is-primary { color: var(--ds-color-primary-strong); background: var(--ds-color-primary-soft); border-color: var(--ds-color-primary-line); }
.ds-chip.is-neutral { color: var(--ds-text-sub); background: var(--ds-surface-subtle); border-color: var(--ds-line); }
</style>
