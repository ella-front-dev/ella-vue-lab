<template>
  <button
    class="ds-button"
    :class="[`is-${variant}`, `is-${size}`, { 'is-block': block, 'is-loading': loading }]"
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <span v-if="$slots.prefix" class="ds-button-icon"><slot name="prefix" /></span>
    <span class="ds-button-label"><slot /></span>
    <span v-if="$slots.suffix" class="ds-button-icon"><slot name="suffix" /></span>
  </button>
</template>

<script setup>
defineProps({
  // primary: 주요 동작, secondary: 보조 동작, outline: 테두리만, ghost: 배경 없음
  variant: { type: String, default: 'secondary', validator: (v) => ['primary', 'secondary', 'outline', 'ghost'].includes(v) },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
});
</script>

<style>
.ds-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--ds-space-1);
  min-width: 0;
  padding: 0 var(--ds-space-4);
  border: 1px solid transparent;
  border-radius: var(--ds-radius-8);
  font: inherit;
  font-family: var(--ds-font-family);
  font-weight: var(--ds-font-weight-semibold);
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s;
}

.ds-button.is-sm { height: var(--ds-control-height-sm); font-size: var(--ds-font-size-13); }
.ds-button.is-md { height: var(--ds-control-height-md); font-size: var(--ds-font-size-14); }
.ds-button.is-lg { height: var(--ds-control-height-lg); padding: 0 var(--ds-space-6); font-size: var(--ds-font-size-16); }
.ds-button.is-block { display: flex; width: 100%; }

.ds-button.is-primary { color: var(--ds-text-inverse); background: var(--ds-color-primary); }
.ds-button.is-primary:hover:not(:disabled) { background: var(--ds-color-primary-strong); }
.ds-button.is-secondary { color: var(--ds-text-default); background: var(--ds-surface-subtle); }
.ds-button.is-secondary:hover:not(:disabled) { background: var(--ds-line-subtle); }
.ds-button.is-outline { color: var(--ds-text-default); background: var(--ds-surface); border-color: var(--ds-line-strong); }
.ds-button.is-outline:hover:not(:disabled) { background: var(--ds-surface-subtle); }
.ds-button.is-ghost { color: var(--ds-text-default); background: transparent; }
.ds-button.is-ghost:hover:not(:disabled) { background: var(--ds-surface-subtle); }

.ds-button:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }
.ds-button:disabled { opacity: 0.4; cursor: default; }
.ds-button.is-loading { cursor: progress; }
.ds-button-icon { display: inline-flex; align-items: center; }
</style>
