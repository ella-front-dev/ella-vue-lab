<template>
  <component
    :is="href ? 'a' : 'button'"
    class="ds-link"
    :class="`is-${tone}`"
    :href="href || undefined"
    :type="href ? undefined : 'button'"
    :target="href && external ? '_blank' : undefined"
    :rel="href && external ? 'noopener noreferrer' : undefined"
  >
    <slot />
    <span v-if="arrow" class="ds-link-arrow" aria-hidden="true"></span>
  </component>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';

// href가 있으면 <a>, 없으면 클릭 이벤트용 <button>. 화면 이동은 쓰는 쪽에서 처리한다
defineProps({
  href: { type: String, default: '' },
  // true면 새 창으로 열고 opener를 끊는다
  external: { type: Boolean, default: false },
  // 글 끝의 화살표 (더 보기 같은 링크)
  arrow: { type: Boolean, default: false },
  tone: { type: String as PropType<'default' | 'muted' | 'primary'>, default: 'default', validator: (v: string) => ['default', 'muted', 'primary'].includes(v) },
});
</script>

<style>
.ds-link {
  display: inline-flex;
  align-items: center;
  gap: var(--ds-space-1);
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-family: var(--ds-font-family);
  cursor: pointer;
}

.ds-link.is-default { color: var(--ds-text-default); }
.ds-link.is-muted { color: var(--ds-text-sub); }
.ds-link.is-primary { color: var(--ds-color-primary); }
.ds-link:hover { text-decoration: underline; text-underline-offset: 3px; }
.ds-link:focus-visible { outline: none; border-radius: var(--ds-radius-4); box-shadow: var(--ds-focus-ring); }

.ds-link-arrow {
  width: 6px;
  height: 6px;
  border-top: 1.5px solid currentcolor;
  border-right: 1.5px solid currentcolor;
  transform: rotate(45deg);
}
</style>
