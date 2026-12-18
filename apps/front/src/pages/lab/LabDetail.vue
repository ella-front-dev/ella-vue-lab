<template>
  <div class="lab-page">
    <template v-if="item">
      <p class="lab-card-meta">
        <eds-badge :variant="item.status === 'done' ? 'success' : 'neutral'">
          {{ item.status === 'done' ? '완료' : '진행 중' }}
        </eds-badge>
        <eds-badge v-if="item.example" variant="neutral">예시</eds-badge>
        <span>{{ item.category }} · {{ item.date }}</span>
      </p>
      <h1 class="lab-title">{{ item.title }}</h1>
      <p class="lab-muted">{{ item.summary }}</p>

      <section class="lab-record" aria-label="기록">
        <h2>문제</h2>
        <p>{{ item.problem }}</p>
        <h2>시도</h2>
        <p>{{ item.attempt }}</p>
        <h2>결과</h2>
        <p>{{ item.result }}</p>
      </section>

      <section v-if="item.demo" class="lab-demo" aria-labelledby="lab-demo-title">
        <h2 id="lab-demo-title">데모</h2>
        <p>{{ item.demo.text }}</p>
        <router-link v-if="item.demo.to" :to="item.demo.to" :class="buttonClassName({ variant: 'secondary' })">
          {{ item.demo.label }}
        </router-link>
      </section>
    </template>
    <div v-else class="lab-empty">
      <p class="lab-empty-title">아직 기록이 없습니다</p>
      <p class="lab-muted">주소에 맞는 실험이 없습니다. 왼쪽 목록에서 골라 주세요.</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { EdsBadge, buttonClassName } from '@ella-ds/vue';
import { findExperiment } from '@/lab/experiments.js';

const route = useRoute();
const item = computed(() => findExperiment(route.params.slug));
</script>
