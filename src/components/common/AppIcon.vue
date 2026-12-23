<template>
  <eds-icon :size="edsSize" :label="label" :style="pixel ? { fontSize: `${pixel}px` } : undefined">
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path :d="path" /></svg>
  </eds-icon>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { EdsIcon, type ControlSize } from '@ella-ds/vue';

/*
 * mdi 아이콘(@mdi/js의 svg 경로)을 EdsIcon 안에 그린다.
 * size는 'sm'|'md'|'lg' 또는 픽셀 숫자, label을 주면 의미 있는 이미지, 없으면 장식이다
 */
const props = defineProps({
  path: { type: String, required: true },
  size: { type: [String, Number], default: 'md' },
  label: { type: String, default: undefined },
});

const pixel = computed(() => (typeof props.size === 'number' ? props.size : 0));
const edsSize = computed(() => (typeof props.size === 'number' ? 'md' : (props.size as ControlSize)));
</script>
