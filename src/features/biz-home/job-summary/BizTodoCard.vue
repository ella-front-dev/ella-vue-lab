<template>
  <div class="biz-home-card biz-todo">
    <p class="biz-home-card-title title-16">오늘 할 일</p>
    <p v-if="todos.empty" class="txt-14 text-gray-600">오늘 할 일이 없어요.</p>
    <ul v-else class="biz-todo-items">
      <li v-for="item in todos.items" :key="item.key">
        <component
          :is="hasTarget(item.target) ? RouterLink : 'div'"
          class="biz-todo-item biz-target"
          :class="{ 'is-urgent': item.dueDays !== undefined }"
          v-bind="targetAttrs(item.target)"
        >
          <span class="biz-todo-head">
            <strong class="title-20">{{ item.value.toLocaleString() }}{{ item.unit }}</strong>
            <!-- 색만으로 알리지 않도록 "입금 기한 "처럼 글자로도 읽힌다 -->
            <span v-if="item.dueDays !== undefined" class="biz-todo-due txt-12">
              <span class="biz-sr-only">입금 기한 </span>D-{{ item.dueDays }}
            </span>
          </span>
          <span class="txt-13 text-gray-600">{{ item.label }}</span>
        </component>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { hasTarget, targetAttrs } from '@/features/biz-home/shared/targets';

defineProps({
  // buildTodos 결과: { items: [{ key, label, unit, value, target, dueDays? }], empty }
  todos: { type: Object, required: true },
});
</script>
