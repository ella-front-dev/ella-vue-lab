<template>
  <div
    ref="root"
    class="ds-menu"
    :class="{ 'is-open': open }"
    @pointerenter="onEnter"
    @pointerleave="onLeave"
    @focusout="onFocusOut"
    @keydown.esc="closeToTrigger"
  >
    <button
      ref="trigger"
      type="button"
      class="ds-menu-trigger"
      :class="{ 'is-on': active }"
      aria-haspopup="menu"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="listId"
      @pointerdown="pointerType = $event.pointerType"
      @click="onTriggerClick"
      @keydown.down.prevent="openAndFocus(0)"
      @keydown.up.prevent="openAndFocus(-1)"
    >
      <slot>{{ label }}</slot>
    </button>
    <ul v-show="open" :id="listId" class="ds-menu-list" :class="`is-${align}`" role="menu">
      <li v-for="item in items" :key="item.key" role="none">
        <button
          type="button"
          role="menuitem"
          class="ds-menu-item"
          tabindex="-1"
          @click="pick(item)"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.home.prevent="focusAt(0)"
          @keydown.end.prevent="focusAt(-1)"
        >
          {{ item.label }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, type PropType } from 'vue';
import type { DsMenuItem } from '../types';
import { nextUid } from '../uid';

defineProps({
  label: { type: String, default: '' },
  // [{ key, label }]
  items: { type: Array as PropType<DsMenuItem[]>, default: () => [] },
  // 현재 화면이 이 메뉴에 속할 때 true (트리거 강조)
  active: { type: Boolean, default: false },
  align: { type: String as PropType<'start' | 'end'>, default: 'start', validator: (v: string) => ['start', 'end'].includes(v) },
});
const emit = defineEmits<{ select: [item: DsMenuItem] }>();

const listId = nextUid('ds-menu');
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const open = ref(false);
let pointerType = '';

// 항목은 화면에 그려진 순서대로 읽는다
const itemButtons = () => (root.value ? [...root.value.querySelectorAll<HTMLElement>('[role="menuitem"]')] : []);

// 마우스는 올리는 것만으로 이미 열려 있으니 클릭이 다시 닫지 않게 한다. 터치·키보드는 여닫는다
const onTriggerClick = () => {
  open.value = pointerType === 'mouse' ? true : !open.value;
  pointerType = '';
};

// 마우스는 올리면 펼치고 벗어나면 접는다. 터치·키보드는 누르거나 방향키로 연다
const onEnter = (e: PointerEvent) => { if (e.pointerType === 'mouse') open.value = true; };
const onLeave = (e: PointerEvent) => { if (e.pointerType === 'mouse') open.value = false; };
// 초점이 메뉴 밖으로 나가면 접는다
const onFocusOut = (e: FocusEvent) => { if (!root.value?.contains(e.relatedTarget as Node | null)) open.value = false; };

const focusAt = (index: number) => {
  const list = itemButtons();
  if (!list.length) return;
  list[index < 0 ? list.length + index : index]?.focus();
};
const move = (step: number) => {
  const list = itemButtons();
  const i = list.indexOf(document.activeElement as HTMLElement);
  focusAt((i + step + list.length) % list.length);
};
const openAndFocus = async (index: number) => {
  open.value = true;
  await nextTick();
  focusAt(index);
};
const closeToTrigger = () => {
  if (!open.value) return;
  open.value = false;
  trigger.value?.focus();
};
const pick = (item: DsMenuItem) => {
  open.value = false;
  trigger.value?.focus();
  emit('select', item);
};
</script>

<style>
.ds-menu { position: relative; display: inline-block; font-family: var(--ds-font-family); }

.ds-menu-trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-1);
  padding: var(--ds-space-2) var(--ds-space-3);
  border: 0;
  border-radius: var(--ds-radius-6);
  color: var(--ds-text-default);
  background: none;
  font: inherit;
  font-weight: var(--ds-font-weight-semibold);
  cursor: pointer;
}

.ds-menu-trigger.is-on, .ds-menu-trigger[aria-expanded='true'] { color: var(--ds-color-primary-strong); }
.ds-menu-trigger:focus-visible, .ds-menu-item:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }

.ds-menu-list {
  position: absolute;
  top: 100%;
  z-index: 1000;
  min-width: 160px;
  margin: 0;
  padding: var(--ds-space-2);
  list-style: none;
  border: 1px solid var(--ds-line);
  border-radius: var(--ds-radius-8);
  background: var(--ds-surface);
  box-shadow: var(--ds-shadow-md);
}

.ds-menu-list.is-start { left: 0; }
.ds-menu-list.is-end { right: 0; }

.ds-menu-item {
  display: block;
  width: 100%;
  padding: var(--ds-space-2) var(--ds-space-3);
  border: 0;
  border-radius: var(--ds-radius-6);
  color: var(--ds-text-default);
  background: none;
  font: inherit;
  font-size: var(--ds-font-size-13);
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

.ds-menu-item:hover { background: var(--ds-surface-subtle); }
</style>
