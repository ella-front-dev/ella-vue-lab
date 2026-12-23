<template>
  <div class="ds-tabs">
    <div class="ds-tabs-list" role="tablist" :aria-label="label || undefined">
      <button
        v-for="(item, i) in items"
        :id="tabId(item.key)"
        :key="item.key"
        ref="tabRefs"
        type="button"
        role="tab"
        class="ds-tab"
        :class="{ 'is-active': item.key === modelValue }"
        :aria-selected="item.key === modelValue"
        :aria-controls="panelId"
        :tabindex="item.key === tabbableKey ? 0 : -1"
        @click="select(item.key)"
        @keydown.right.prevent="move(i, 1)"
        @keydown.left.prevent="move(i, -1)"
        @keydown.home.prevent="move(i, 0, 0)"
        @keydown.end.prevent="move(i, 0, items.length - 1)"
      >
        <slot name="label" :item="item">
          {{ item.label }}<span v-if="item.count !== undefined" class="ds-tab-count"> ({{ item.count }})</span>
        </slot>
      </button>
    </div>
    <div
      :id="panelId"
      class="ds-tabs-panel"
      role="tabpanel"
      tabindex="0"
      :aria-labelledby="hasActive ? tabId(modelValue) : undefined"
    >
      <slot :active="modelValue" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, type PropType } from 'vue';
import type { DsTabItem } from '../types';
import { nextUid } from '../uid';

const props = defineProps({
  // 선택된 탭의 key
  modelValue: { type: String, default: '' },
  // [{ key, label, count? }]
  items: { type: Array as PropType<DsTabItem[]>, default: () => [] },
  // 탭 목록의 이름 (보조 기기용)
  label: { type: String, default: '' },
});
const emit = defineEmits<{ 'update:modelValue': [key: string] }>();

const uid = nextUid('ds-tabs');
const panelId = `${uid}-panel`;
const tabRefs = ref<HTMLButtonElement[]>([]);

// key에 공백 같은 문자가 있어도 id가 깨지지 않게 한다
function tabId(key: string) {
  return `${uid}-tab-${String(key).replace(/\W+/g, '_')}`;
}

// 선택값이 목록에 없으면(처음 비어 있을 때 등) 첫 탭이 키보드로 들어가는 자리다
const hasActive = computed(() => props.items.some((item) => item.key === props.modelValue));
const tabbableKey = computed(() => (hasActive.value ? props.modelValue : props.items[0]?.key));

function select(key: string) {
  if (key !== props.modelValue) emit('update:modelValue', key);
}

// 방향키: 이전·다음 탭으로 (끝에서 반대쪽으로 이어짐), Home·End: 첫·끝 탭으로. 선택과 포커스를 함께 옮긴다
function move(from: number, step: number, to?: number) {
  const count = props.items.length;
  if (count === 0) return;
  const next = to !== undefined ? to : (from + step + count) % count;
  select(props.items[next].key);
  tabRefs.value[next]?.focus();
}
</script>

<style>
.ds-tabs { font-family: var(--ds-font-family); }
.ds-tabs-list { display: flex; gap: var(--ds-space-1); border-bottom: 1px solid var(--ds-line); }

.ds-tab {
  padding: var(--ds-space-3) var(--ds-space-4);
  border: 0;
  border-bottom: 2px solid transparent;
  font: inherit;
  font-size: var(--ds-font-size-14);
  font-weight: var(--ds-font-weight-semibold);
  color: var(--ds-text-mute);
  background: none;
  cursor: pointer;
}

.ds-tab.is-active { color: var(--ds-text-strong); border-bottom-color: var(--ds-text-strong); }
.ds-tab:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }
.ds-tabs-panel:focus-visible { outline: none; box-shadow: var(--ds-focus-ring); }
</style>
