<template>
  <div class="lab-page">
    <h1 class="lab-title">실험</h1>
    <template v-if="experiments.length">
      <div class="lab-filters" role="group" aria-label="카테고리 필터">
        <button
          v-for="option in options"
          :key="option"
          type="button"
          class="lab-filter"
          :aria-pressed="selected === option ? 'true' : 'false'"
          @click="selected = option"
        >
          {{ option }}
        </button>
      </div>
      <ul class="lab-grid">
        <li v-for="item in visible" :key="item.slug">
          <router-link :to="Path.lab.detail(item.slug)" class="lab-card">
            <span class="lab-card-meta">
              <eds-badge :variant="item.status === 'done' ? 'success' : 'neutral'">
                {{ item.status === 'done' ? '완료' : '진행 중' }}
              </eds-badge>
              <eds-badge v-if="item.example" variant="neutral">예시</eds-badge>
              <span>{{ item.category }} · {{ item.date }}</span>
            </span>
            <strong class="lab-card-title">{{ item.title }}</strong>
            <span class="lab-card-summary">{{ item.summary }}</span>
          </router-link>
        </li>
      </ul>
    </template>
    <div v-else class="lab-empty">
      <p class="lab-empty-title">아직 기록이 없습니다</p>
      <p class="lab-muted">실험을 마치면 src/lab/experiments.js에 문제·시도·결과를 적어 둡니다.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { EdsBadge } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
import { categories, experiments } from '@/lab/experiments';

const ALL = '전체';
const options = [ALL, ...categories];
const selected = ref(ALL);
const visible = computed(() => (selected.value === ALL ? experiments : experiments.filter(e => e.category === selected.value)));
</script>
