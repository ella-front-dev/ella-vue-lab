<template>
  <div class="biz-home-card biz-board" :class="`biz-board-${type}`">
    <div class="biz-home-card-head">
      <p class="title-18">{{ title }}</p>
    </div>

    <ul v-if="items.length" class="biz-board-list">
      <li v-for="item in items" :key="item.id">
        <p class="txt-13">
          <span class="board-text">{{ item.text }}</span>
          <span v-if="item.date" class="item-date txt-12 text-gray-500">{{ item.date }}</span>
        </p>
      </li>
    </ul>
    <p v-else class="list-empty txt-14">등록된 글이 없어요.</p>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';

export interface BoardItem {
  id: number;
  text: string;
  date?: string;
}

defineProps({
  title: { type: String, required: true },
  // notice: 글머리 점 + 날짜, faq: Q 표시
  type: { type: String as PropType<'notice' | 'faq'>, default: 'notice' },
  items: { type: Array as PropType<BoardItem[]>, default: () => [] },
});
</script>
