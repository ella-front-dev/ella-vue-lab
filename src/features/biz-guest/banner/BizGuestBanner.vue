<template>
  <ds-carousel class="biz-guest-banner" :items="items" label="기업 회원 소개 배너" :interval="5000">
    <template #default="{ item }">
      <div class="biz-guest-banner-slide" :class="`biz-guest-banner-tone-${item.tone}`">
        <div class="biz-guest-banner-text">
          <p class="biz-guest-banner-title">{{ item.title }}</p>
          <p class="biz-guest-banner-desc">{{ item.text }}</p>
        </div>
        <!-- 자리 표시용 그림. 실제 이미지가 생기면 바꾼다 -->
        <svg class="biz-guest-banner-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
          <circle cx="60" cy="60" r="48" />
          <rect x="34" y="38" width="52" height="10" rx="5" />
          <rect x="34" y="56" width="40" height="10" rx="5" />
          <rect x="34" y="74" width="28" height="10" rx="5" />
        </svg>
      </div>
    </template>
  </ds-carousel>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';
import { DsCarousel } from '@ds';

export interface GuestBannerItem {
  key: string;
  tone: string;
  title: string;
  text: string;
}

defineProps({
  items: { type: Array as PropType<GuestBannerItem[]>, default: () => [] },
});
</script>
