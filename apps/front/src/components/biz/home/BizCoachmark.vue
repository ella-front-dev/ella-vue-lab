<template>
  <v-dialog :model-value="true" max-width="420" persistent>
    <v-card class="pa-6">
      <p class="title-18">{{ COACHMARK_MSG.title }}</p>
      <ol class="coachmark-list txt-14">
        <li v-for="(text, i) in COACHMARK_MSG.items" :key="i">{{ text }}</li>
      </ol>
      <v-checkbox v-model="dontShow" :label="COACHMARK_MSG.dontShow" density="compact" hide-details />
      <v-btn class="btn _primary _size40" variant="flat" block @click="emit('close', dontShow)">
        {{ COACHMARK_MSG.close }}
      </v-btn>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref } from 'vue';
import { COACHMARK_MSG } from '@/composable/utils/biz-home/messages.js';

// 닫을 때 "다시 보지 않기" 선택 여부를 함께 알린다
const emit = defineEmits(['close']);
const dontShow = ref(false);
</script>
