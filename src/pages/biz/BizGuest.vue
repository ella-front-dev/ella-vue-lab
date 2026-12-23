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
                <p class="biz-guest-card-title">{{ tab.title }}</p>
                <p class="biz-guest-sub">{{ tab.text }}</p>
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

<script setup>
import { onMounted, ref } from 'vue';
import { DsTabs } from '@ds';
import { EdsCard } from '@ella-ds/vue';
import BizBoardCard from '@/features/biz-home/board/BizBoardCard.vue';
import BizGuestBanner from '@/features/biz-guest/banner/BizGuestBanner.vue';
import BizGuestLogin from '@/features/biz-guest/login/BizGuestLogin.vue';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard.js';
import { BANNERS, INTRO_TABS, PROMOTIONS } from '@/features/biz-guest/content.js';

const activeTab = ref(INTRO_TABS[0].key);
const notices = ref([]);
const faqs = ref([]);

const dataOf = settled => (settled.status === 'fulfilled' && settled.value?.code === '0000' ? settled.value.data : null);

// 공지·FAQ를 못 받아도 나머지 화면은 보여준다 (빈 목록 안내가 나온다)
onMounted(async () => {
  const results = await Promise.allSettled([actionNoticeList({ size: 5 }), actionFaqList({ size: 5 })]);
  const [noticeData, faqData] = results.map(dataOf);
  notices.value = (noticeData?.list ?? []).map(n => ({ id: n.noticeId, text: n.title, date: n.createdAt }));
  faqs.value = (faqData?.list ?? []).map(f => ({ id: f.faqId, text: f.question }));
});
</script>
