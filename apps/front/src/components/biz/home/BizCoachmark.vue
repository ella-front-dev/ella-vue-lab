<template>
  <ds-dialog :model-value="true" :title="COACHMARK_MSG.title" persistent>
    <ol class="coachmark-list txt-14">
      <li v-for="(text, i) in COACHMARK_MSG.items" :key="i">{{ text }}</li>
    </ol>
    <v-checkbox v-model="dontShow" :label="COACHMARK_MSG.dontShow" density="compact" hide-details />
    <template #actions>
      <ds-button variant="primary" block @click="emit('close', dontShow)">{{ COACHMARK_MSG.close }}</ds-button>
    </template>
  </ds-dialog>
</template>

<script setup>
import { ref } from 'vue';
import { DsButton, DsDialog } from '@ds';
import { COACHMARK_MSG } from '@/composable/utils/biz-home/messages.js';

// 닫을 때 "다시 보지 않기" 선택 여부를 함께 알린다
const emit = defineEmits(['close']);
const dontShow = ref(false);
</script>
