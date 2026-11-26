<template>
  <component :is="as" class="ds-card">
    <header v-if="title || $slots.more" class="ds-card-head">
      <component :is="headingTag" v-if="title" class="ds-card-title">{{ title }}</component>
      <div v-if="$slots.more" class="ds-card-more"><slot name="more" /></div>
    </header>
    <div class="ds-card-body"><slot /></div>
  </component>
</template>

<script setup>
defineProps({
  title: { type: String, default: '' },
  // 바깥 태그와 제목 태그. 문서의 제목 단계에 맞게 고른다
  as: { type: String, default: 'section' },
  headingTag: { type: String, default: 'h2' },
});
</script>

<style>
.ds-card {
  padding: var(--ds-space-5);
  border: 1px solid var(--ds-line);
  border-radius: var(--ds-radius-12);
  color: var(--ds-text-default);
  background: var(--ds-surface);
  font-family: var(--ds-font-family);
}

.ds-card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--ds-space-3); }
.ds-card-title { margin: 0; font-size: var(--ds-font-size-18); font-weight: var(--ds-font-weight-bold); color: var(--ds-text-strong); }
.ds-card-more { font-size: var(--ds-font-size-13); }
</style>
