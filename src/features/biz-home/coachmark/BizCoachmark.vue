<template>
  <eds-dialog open :title="COACHMARK_MSG.title" persistent>
    <ol class="coachmark-list txt-14">
      <li v-for="(text, i) in COACHMARK_MSG.items" :key="i">{{ text }}</li>
    </ol>
    <eds-checkbox v-model="dontShow" :label="COACHMARK_MSG.dontShow" />
    <template #footer>
      <eds-button full-width @click="emit('close', dontShow)">{{ COACHMARK_MSG.close }}</eds-button>
    </template>
  </eds-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { EdsButton, EdsCheckbox, EdsDialog } from '@ella-ds/vue';
import { COACHMARK_MSG } from '@/features/biz-home/shared/messages';

// 닫을 때 "다시 보지 않기" 선택 여부를 함께 알린다
const emit = defineEmits(['close']);
const dontShow = ref(false);
</script>
