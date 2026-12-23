<template>
  <span
    ref="root"
    class="ds-tooltip"
    tabindex="0"
    :aria-describedby="open ? tipId : undefined"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @pointerdown="onDown"
    @click="onClick"
    @focus="onFocus"
    @blur="open = false"
    @keydown.esc="open = false"
  >
    <slot />
    <span v-if="open" :id="tipId" class="ds-tooltip-bubble" :class="`is-${placement}`" role="tooltip">{{ text }}</span>
  </span>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, type PropType } from 'vue';
import { nextUid } from '../uid';

defineProps({
  // 말풍선에 보일 전체 문구
  text: { type: String, required: true },
  placement: { type: String as PropType<'top' | 'bottom'>, default: 'bottom', validator: (v: string) => ['top', 'bottom'].includes(v) },
});

const tipId = nextUid('ds-tooltip');
const root = ref<HTMLElement | null>(null);
const open = ref(false);
let touch = false;

// 마우스는 올리면 열고 벗어나면 닫는다. 터치는 탭하면 열고 닫는다
const isMouse = (e: PointerEvent) => e.pointerType === 'mouse';
const onEnter = (e: PointerEvent) => { if (isMouse(e)) open.value = true; };
const onLeave = (e: PointerEvent) => { if (isMouse(e)) open.value = false; };
const onDown = (e: PointerEvent) => { touch = !isMouse(e); };
// 터치 탭은 초점이 먼저 오므로, 여기서 열면 곧이은 click이 다시 닫아 버린다. 탭은 click이 맡는다
const onFocus = () => { if (!touch) open.value = true; };
const onClick = () => {
  if (!touch) return;
  touch = false;
  open.value = !open.value;
};
// 바깥을 누르면 닫는다 (터치에서는 초점이 안 옮겨질 수 있다)
const onOutside = (e: PointerEvent) => { if (open.value && !root.value?.contains(e.target as Node | null)) open.value = false; };

onMounted(() => document.addEventListener('pointerdown', onOutside));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutside));
</script>

<style>
.ds-tooltip { position: relative; display: inline-block; max-width: 100%; }
.ds-tooltip:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); border-radius: var(--ds-radius-4); }

.ds-tooltip-bubble {
  position: absolute;
  left: 0;
  z-index: 1000;
  width: max-content;
  max-width: 226px;
  padding: var(--ds-space-3);
  border: 1px solid var(--ds-line);
  border-radius: var(--ds-radius-8);
  color: var(--ds-text-default);
  background: var(--ds-surface);
  box-shadow: var(--ds-shadow-md);
  font-family: var(--ds-font-family);
  font-size: var(--ds-font-size-12);
  font-weight: var(--ds-font-weight-regular);
  line-height: 1.5;
  white-space: normal;
  overflow-wrap: anywhere;
}

.ds-tooltip-bubble.is-bottom { top: calc(100% + var(--ds-space-2)); }
.ds-tooltip-bubble.is-top { bottom: calc(100% + var(--ds-space-2)); }
</style>
