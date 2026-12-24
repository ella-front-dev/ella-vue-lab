<template>
  <div class="lab-theme">
    <eds-select v-model="theme" label="테마" hide-label size="sm" :options="OPTIONS" />
    <eds-color-mode-toggle />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { EdsColorModeToggle, EdsSelect } from '@ella-ds/vue';

/*
 * 연습장·샘플 공통 테마 전환: 테마(ella·teal)는 <html data-theme>, 라이트·다크는 EdsColorModeToggle이 <html data-mode>를 바꾼다
 * 선택은 이 브라우저에만 저장한다 (저장값이 없거나 저장소를 못 쓰면 기본 teal, index.html과 같은 값)
 */
const THEMES = ['ella', 'teal'];
const OPTIONS = THEMES.map(value => ({ value, label: value }));
const DEFAULT_THEME = 'teal';
const KEY = 'labTheme';

const read = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return THEMES.includes(saved as string) ? (saved as string) : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

const theme = ref(read());
watch(
  theme,
  value => {
    document.documentElement.setAttribute('data-theme', value);
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // 저장 못 해도 이번 화면에서는 바뀐다
    }
  },
  { immediate: true },
);
</script>
