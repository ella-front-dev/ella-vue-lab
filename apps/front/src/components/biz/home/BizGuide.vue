<template>
  <div class="biz-guide">
    <div class="biz-guide-tips">
      <div class="cont-block-inner">
        <h2 class="biz-home-section-title">빠른 채용을 위한 TIP</h2>
        <ul>
          <li v-for="tip in TIPS" :key="tip.link">
            <p>
              {{ tip.text }}<br />
              <strong>{{ tip.strong }}</strong>
            </p>
            <button type="button" @click="showPreparing">
              {{ tip.link }}
              <v-icon icon="mdi-arrow-right-circle-outline" size="16" />
            </button>
          </li>
        </ul>
      </div>
    </div>

    <div class="cont-block-inner">
      <h2 class="biz-home-section-title">부가 서비스</h2>
      <ul class="biz-guide-services">
        <li v-for="service in SERVICES" :key="service.name">
          <button type="button" @click="showPreparing">
            <span class="icon"><v-icon :icon="service.icon" size="20" /></span>
            {{ service.name }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { showPreparing } from '@/composable/utils/alertUtil.js';

// 고정 안내. 연결할 화면이 생기면 버튼에 이동을 붙인다
const TIPS = [
  { text: '공고를 목록 위쪽에', strong: '오래 노출하고 싶다면', link: '노출 상품 알아보기' },
  { text: '지원을 기다리지 말고', strong: '인재에게 직접 연락해 보세요', link: '인재 검색 이용하기' },
  { text: '공고 제목과 조건을', strong: '구체적으로 쓰면 지원이 늘어요', link: '작성 요령 보기' },
];

const SERVICES = [
  { name: '등록 기준 안내', icon: 'mdi-format-list-checks' },
  { name: '증빙 서류 발급', icon: 'mdi-receipt-text-outline' },
  { name: '거래 내역 조회', icon: 'mdi-file-search-outline' },
  { name: '계약서 양식', icon: 'mdi-file-sign' },
  { name: '시급 계산하기', icon: 'mdi-calculator-variant-outline' },
];
</script>
