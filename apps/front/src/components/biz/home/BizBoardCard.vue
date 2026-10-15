<template>
  <div class="biz-home-card biz-board" :class="`biz-board-${type}`">
    <div class="biz-home-card-head">
      <h2 class="biz-home-card-title">{{ title }}</h2>
      <button type="button" class="biz-home-more" @click="showPreparing">더 보기</button>
    </div>

    <ul v-if="items.length" class="biz-board-list">
      <li v-for="item in items" :key="item.id">
        <button type="button" @click="showPreparing">
          <span class="text">{{ item.text }}</span>
          <span v-if="item.date" class="item-date">{{ item.date }}</span>
        </button>
      </li>
    </ul>
    <p v-else class="list-empty">등록된 글이 없어요.</p>
  </div>
</template>

<script setup>
import { showPreparing } from '@/composable/utils/alertUtil.js';

defineProps({
  title: { type: String, required: true },
  // notice: 글머리 점 + 날짜, faq: Q 표시
  type: { type: String, default: 'notice' },
  // [{ id, text, date? }]
  items: { type: Array, default: () => [] },
});
</script>
