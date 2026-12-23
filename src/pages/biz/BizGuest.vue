<template>
  <section class="ly-contents biz-guest-page">
    <div class="cont-block-inner">
      <div class="biz-guest-top">
        <div class="biz-guest-main">
          <biz-guest-banner :items="BANNERS" />
          <ul class="biz-guest-promos">
            <li v-for="promo in PROMOTIONS" :key="promo.key">
              <eds-card class="biz-guest-promo">
                <template #header><h3 class="biz-guest-card-title">{{ promo.title }}</h3></template>
                <p class="biz-guest-sub">{{ promo.text }}</p>
              </eds-card>
            </li>
          </ul>
        </div>
        <biz-guest-login class="biz-guest-side" />
      </div>

      <div class="biz-guest-intro">
        <h2 class="biz-guest-section-title">서비스 소개</h2>
        <ds-tabs v-model="activeTab" :items="INTRO_TABS" label="서비스 소개">
          <template #default="{ active }">
            <template v-for="tab in INTRO_TABS" :key="tab.key">
              <div v-if="tab.key === active" class="biz-guest-intro-panel">
                <div class="biz-guest-intro-head">
                  <div>
                    <p class="biz-guest-intro-title">{{ tab.title }}</p>
                    <p class="biz-guest-sub">{{ tab.text }}</p>
                  </div>
                  <ol class="biz-guest-steps" aria-label="시작하는 순서">
                    <li v-for="(step, i) in tab.steps" :key="step"><span class="biz-guest-step-no" aria-hidden="true">{{ i + 1 }}</span>{{ step }}</li>
                  </ol>
                </div>
                <ul class="biz-guest-points">
                  <li v-for="point in tab.points" :key="point.title">
                    <span class="biz-guest-point-icon"><app-icon :path="ICONS[point.icon]" :size="20" /></span>
                    <p class="biz-guest-card-title">{{ point.title }}</p>
                    <p class="biz-guest-sub">{{ point.text }}</p>
                  </li>
                </ul>
              </div>
            </template>
          </template>
        </ds-tabs>
      </div>

      <div class="biz-guest-boards">
        <biz-board-card title="공지사항" type="notice" :items="notices" />
        <biz-board-card title="자주하는 질문" type="faq" :items="faqs" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ApiResponse } from '@/types';
import type { BoardItem } from '@/features/biz-home/board/BizBoardCard.vue';
import { onMounted, ref } from 'vue';
import { DsTabs } from '@ds';
import { EdsCard } from '@ella-ds/vue';
import {
  mdiBellOutline,
  mdiChartBar,
  mdiContentSaveOutline,
  mdiFormatListBulleted,
  mdiMagnify,
  mdiPencilOutline,
  mdiRefresh,
  mdiSendOutline,
  mdiStarOutline,
} from '@mdi/js';
import AppIcon from '@/components/common/AppIcon.vue';
import BizBoardCard from '@/features/biz-home/board/BizBoardCard.vue';
import BizGuestBanner from '@/features/biz-guest/banner/BizGuestBanner.vue';
import BizGuestLogin from '@/features/biz-guest/login/BizGuestLogin.vue';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard';
import { BANNERS, INTRO_TABS, PROMOTIONS } from '@/features/biz-guest/content';

// 서비스 소개 특징 카드의 아이콘 (content.js의 icon 이름 → 아이콘)
const ICONS: Record<string, string> = {
  form: mdiPencilOutline,
  draft: mdiContentSaveOutline,
  repost: mdiRefresh,
  list: mdiFormatListBulleted,
  bell: mdiBellOutline,
  chart: mdiChartBar,
  search: mdiMagnify,
  star: mdiStarOutline,
  send: mdiSendOutline,
};

const activeTab = ref(INTRO_TABS[0].key);
const notices = ref<BoardItem[]>([]);
const faqs = ref<BoardItem[]>([]);

const dataOf = <T,>(settled: PromiseSettledResult<ApiResponse<T> | undefined>) =>
  settled.status === 'fulfilled' && settled.value?.code === '0000' ? settled.value.data : null;

// 공지·FAQ를 못 받아도 나머지 화면은 보여준다 (빈 목록 안내가 나온다)
onMounted(async () => {
  const results = await Promise.allSettled([actionNoticeList({ size: 5 }), actionFaqList({ size: 5 })]);
  const [noticeData, faqData] = [dataOf(results[0]), dataOf(results[1])];
  notices.value = (noticeData?.list ?? []).map(n => ({ id: n.noticeId, text: n.title, date: n.createdAt }));
  faqs.value = (faqData?.list ?? []).map(f => ({ id: f.faqId, text: f.question }));
});
</script>
