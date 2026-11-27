<template>
  <Teleport to="body">
    <div v-if="modelValue" class="ds-dialog-overlay" @mousedown.self.prevent="onOverlay">
      <div
        ref="panel"
        class="ds-dialog"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        :aria-labelledby="titleId"
        @keydown.esc.stop="onEsc"
        @keydown.tab="trapTab"
      >
        <h2 :id="titleId" class="ds-dialog-title">{{ title }}</h2>
        <div class="ds-dialog-body"><slot /></div>
        <div v-if="$slots.actions" class="ds-dialog-actions"><slot name="actions" /></div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { nextUid } from '../uid.js';

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, required: true },
  // true면 바깥 클릭·Esc로 닫히지 않는다. 닫기 버튼을 actions 슬롯에 직접 둔다
  persistent: { type: Boolean, default: false },
});
const emit = defineEmits(['update:modelValue']);

const titleId = nextUid('ds-dialog-title');
const panel = ref(null);
let opener = null;
let prevOverflow = '';

// 닫힐 때와 부모가 v-if로 없앨 때 모두 스크롤 잠금을 풀고 초점을 돌려준다
const release = () => {
  document.body.style.overflow = prevOverflow;
  opener?.focus?.();
  opener = null;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const focusables = () => (panel.value ? [...panel.value.querySelectorAll(FOCUSABLE)] : []);

const close = () => emit('update:modelValue', false);
const onOverlay = () => { if (!props.persistent) close(); };
const onEsc = () => { if (!props.persistent) close(); };

// Tab이 대화상자 밖으로 나가지 않게 처음과 끝을 이어 준다
const trapTab = (e) => {
  const list = focusables();
  if (!list.length) { e.preventDefault(); return; }
  const first = list[0];
  const last = list[list.length - 1];
  const active = document.activeElement;
  if (e.shiftKey && (active === first || active === panel.value)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
};

watch(() => props.modelValue, async (open) => {
  if (open) {
    opener = document.activeElement;
    prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    await nextTick();
    (focusables()[0] ?? panel.value)?.focus();
  } else if (opener) {
    release();
  }
}, { immediate: true });

onBeforeUnmount(() => { if (opener) release(); });
</script>

<style>
.ds-dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--ds-space-4);
  background: var(--ds-overlay);
}

.ds-dialog {
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
  padding: var(--ds-space-6);
  border-radius: var(--ds-radius-12);
  color: var(--ds-text-default);
  background: var(--ds-surface);
  box-shadow: var(--ds-shadow-md);
  font-family: var(--ds-font-family);
}

.ds-dialog:focus { outline: none; }
.ds-dialog-title { margin: 0 0 var(--ds-space-3); font-size: var(--ds-font-size-18); font-weight: var(--ds-font-weight-bold); color: var(--ds-text-strong); }
.ds-dialog-body { font-size: var(--ds-font-size-14); }
.ds-dialog-actions { display: flex; gap: var(--ds-space-2); margin-top: var(--ds-space-5); }
.ds-dialog-actions > * { flex: 1; }
</style>
