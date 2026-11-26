<template>
  <div class="ds-textfield" :class="[$attrs.class, { 'is-invalid': invalid, 'is-disabled': disabled }]" :style="$attrs.style">
    <label v-if="label" class="ds-textfield-label" :for="inputId">{{ label }}</label>
    <input
      v-bind="inputAttrs"
      :id="inputId"
      class="ds-textfield-input"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="invalid ? 'true' : undefined"
      :aria-describedby="describedBy"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <p v-if="hint" :id="hintId" class="ds-textfield-hint" :role="invalid ? 'alert' : undefined">{{ hint }}</p>
  </div>
</template>

<script setup>
import { computed, useAttrs } from 'vue';
import { nextUid } from '../uid.js';

// class·style은 바깥 감싸개에, autocomplete·name·aria-* 같은 나머지 속성은 <input>에 붙는다
defineOptions({ inheritAttrs: false });

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  // 입력칸 아래 안내·오류 문구
  hint: { type: String, default: '' },
  invalid: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  id: { type: String, default: '' },
});
const emit = defineEmits(['update:modelValue']);

const uid = nextUid('ds-field');
const inputId = computed(() => props.id || uid);
const hintId = computed(() => `${inputId.value}-hint`);

const attrs = useAttrs();
const inputAttrs = computed(() => {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
});
// 쓰는 쪽이 넘긴 aria-describedby와 안내 문구 id를 함께 건다
const describedBy = computed(() => [attrs['aria-describedby'], props.hint ? hintId.value : ''].filter(Boolean).join(' ') || undefined);
</script>

<style>
.ds-textfield { display: flex; flex-direction: column; gap: var(--ds-space-1); font-family: var(--ds-font-family); }
.ds-textfield-label { font-size: var(--ds-font-size-13); font-weight: var(--ds-font-weight-medium); color: var(--ds-text-sub); }

.ds-textfield-input {
  height: var(--ds-control-height-md);
  padding: 0 var(--ds-space-3);
  border: 1px solid var(--ds-line-strong);
  border-radius: var(--ds-radius-8);
  font: inherit;
  font-size: var(--ds-font-size-14);
  color: var(--ds-text-strong);
  background: var(--ds-surface);
}

.ds-textfield-input::placeholder { color: var(--ds-text-mute); }
.ds-textfield-input:focus { outline: none; border-color: var(--ds-color-primary); box-shadow: var(--ds-focus-ring); }
.ds-textfield.is-invalid .ds-textfield-input { border-color: var(--ds-color-danger); }
.ds-textfield.is-disabled .ds-textfield-input { color: var(--ds-text-mute); background: var(--ds-surface-subtle); }
.ds-textfield-hint { margin: 0; font-size: var(--ds-font-size-12); color: var(--ds-text-sub); }
.ds-textfield.is-invalid .ds-textfield-hint { color: var(--ds-color-danger); }
</style>
