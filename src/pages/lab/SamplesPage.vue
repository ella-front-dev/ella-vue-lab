<template>
  <div class="lab-page">
    <h1 class="lab-title">샘플</h1>
    <p class="lab-muted">기존에 만든 화면 묶음입니다. 샘플 안에서는 원래 레이아웃을 그대로 씁니다.</p>
    <ul class="lab-grid">
      <li v-for="sample in samples" :key="sample.to">
        <router-link :to="sample.to" class="lab-card">
          <strong class="lab-card-title">{{ sample.title }}</strong>
          <span class="lab-card-summary">{{ sample.summary }}</span>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script setup>
import Path from '@/paths/routingPath.js';

// 실제로 있는 화면만 둔다
const samples = [
  {
    title: '채용 공고 샘플',
    summary: '메인, 로그인, 채용 공고 목록·상세·등록·수정·삭제 (개발 모드는 MSW 응답)',
    to: Path.main,
  },
  {
    title: '기업 홈 샘플',
    summary: '로그인 전 기업 화면(배너·로그인·공지/FAQ)과 기업 홈(현황·인재·상품·회사 카드, 안내 대화상자) (개발 모드는 MSW 응답)',
    to: Path.biz.guest,
  },
];
</script>
