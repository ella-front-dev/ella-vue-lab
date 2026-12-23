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
        <template v-if="item.before || item.after">
          <h2>전과 후</h2>
          <div class="lab-compare">
            <div v-if="item.before">
              <h3>전</h3>
              <p>{{ item.before }}</p>
            </div>
            <div v-if="item.after">
              <h3>후</h3>
              <p>{{ item.after }}</p>
            </div>
          </div>
        </template>
        <template v-if="item.evidence?.length">
          <h2>근거</h2>
          <ul>
            <li v-for="line in item.evidence" :key="line">{{ line }}</li>
          </ul>
        </template>
      </section>

      <section v-if="item.demo" class="lab-demo" aria-labelledby="lab-demo-title">
        <h2 id="lab-demo-title">데모</h2>
        <p>{{ item.demo.text }}</p>
        <component :is="demoComponents[item.demo.component!]" v-if="demoComponents[item.demo.component!]" />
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

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { EdsBadge, buttonClassName } from '@ella-ds/vue';
import { findExperiment } from '@/lab/experiments';
import { demoComponents } from '@/lab/demos/index';

const route = useRoute();
const item = computed(() => findExperiment(route.params.slug as string));
</script>
