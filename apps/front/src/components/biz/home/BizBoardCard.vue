<template>
  <div class="biz-home-card biz-board" :class="`biz-board-${type}`">
    <div class="biz-home-card-head">
      <p class="title-18">{{ title }}</p>
      <eds-button variant="ghost" class="btn-link _size12 _gray-600 no-line _arrow" @click="showPreparing">더 보기</eds-button>
    </div>

    <ul v-if="items.length" class="biz-board-list">
      <li v-for="item in items" :key="item.id">
        <button type="button" class="txt-13" @click="showPreparing">
          <span class="board-text">{{ item.text }}</span>
          <span v-if="item.date" class="item-date txt-12 text-gray-500">{{ item.date }}</span>
        </button>
      </li>
    </ul>
    <p v-else class="list-empty txt-14">등록된 글이 없어요.</p>
  </div>
</template>

<script setup>
import { EdsButton } from '@ella-ds/vue';
import { showPreparing } from '@/composable/utils/alertUtil.js';

defineProps({
  title: { type: String, required: true },
  // notice: 글머리 점 + 날짜, faq: Q 표시
  type: { type: String, default: 'notice' },
  // [{ id, text, date? }]
  items: { type: Array, default: () => [] },
});
</script>
