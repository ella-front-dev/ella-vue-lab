<template>
  <ul class="ds-accordion">
    <li
      v-for="item in items"
      :key="item.key"
      class="ds-accordion-item"
      :class="{ 'is-open': item.key === modelValue }"
    >
      <button
        :id="buttonId(item.key)"
        type="button"
        class="ds-accordion-trigger"
        :aria-expanded="item.key === modelValue"
        :aria-controls="panelId(item.key)"
        @click="toggle(item.key)"
      >
        <span class="ds-accordion-title"><slot name="title" :item="item">{{ item.title }}</slot></span>
        <span class="ds-accordion-chevron" aria-hidden="true"></span>
      </button>
      <div
        v-show="item.key === modelValue"
        :id="panelId(item.key)"
        class="ds-accordion-panel"
        role="region"
        :aria-labelledby="buttonId(item.key)"
      >
        <slot name="panel" :item="item" />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';
import type { DsAccordionItem } from '../types';
import { nextUid } from '../uid';

const props = defineProps({
  // 펼쳐진 항목의 key (없으면 빈 문자열). 한 번에 하나만 펼친다
  modelValue: { type: String, default: '' },
  // [{ key, title }]
  items: { type: Array as PropType<DsAccordionItem[]>, default: () => [] },
});
const emit = defineEmits<{ 'update:modelValue': [key: string] }>();

const uid = nextUid('ds-acc');

function buttonId(key: string) {
  return `${uid}-button-${key}`;
}

function panelId(key: string) {
  return `${uid}-panel-${key}`;
}

function toggle(key: string) {
  emit('update:modelValue', key === props.modelValue ? '' : key);
}
</script>

<style>
.ds-accordion { margin: 0; padding: 0; list-style: none; font-family: var(--ds-font-family); }
.ds-accordion-item { border-bottom: 1px solid var(--ds-line-subtle); }

.ds-accordion-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  width: 100%;
  padding: var(--ds-space-4) var(--ds-space-2);
  border: 0;
  font: inherit;
  font-size: var(--ds-font-size-14);
  font-weight: var(--ds-font-weight-medium);
  color: var(--ds-text-strong);
  text-align: left;
  background: none;
  cursor: pointer;
}

.ds-accordion-trigger:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }

.ds-accordion-chevron {
  flex: none;
  width: 8px;
  height: 8px;
  border-right: 1.5px solid var(--ds-text-sub);
  border-bottom: 1.5px solid var(--ds-text-sub);
  transform: rotate(45deg);
  transition: transform 0.15s;
}

.ds-accordion-item.is-open .ds-accordion-chevron { transform: rotate(-135deg); }

.ds-accordion-panel {
  padding: var(--ds-space-4);
  font-size: var(--ds-font-size-14);
  color: var(--ds-text-sub);
  background: var(--ds-surface-subtle);
}
</style>
