<template>
  <section class="ly-contents biz-guest-page">
    <div class="cont-block-inner">
      <div class="biz-guest-top">
        <div class="biz-guest-main">
          <biz-guest-banner :items="BANNERS" />
          <ul class="biz-guest-promos">
            <li v-for="promo in PROMOTIONS" :key="promo.key">
              <eds-card>
                <template #header><h3 class="title-16">{{ promo.title }}</h3></template>
                <p class="txt-14 text-gray-600">{{ promo.text }}</p>
                <ds-link class="biz-guest-more" arrow @click="showPreparing">자세히 보기</ds-link>
              </eds-card>
            </li>
          </ul>
        </div>
        <biz-guest-login class="biz-guest-side" />
      </div>

      <div class="biz-guest-intro">
        <h2 class="title-18">서비스 소개</h2>
        <ds-tabs v-model="activeTab" :items="INTRO_TABS" label="서비스 소개">
          <template #default="{ active }">
            <template v-for="tab in INTRO_TABS" :key="tab.key">
              <div v-if="tab.key === active">
                <p class="title-16">{{ tab.title }}</p>
                <p class="txt-14 text-gray-600">{{ tab.text }}</p>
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
import { DsLink, DsTabs } from '@ds';
import { EdsCard } from '@ella-ds/vue';
import BizBoardCard from '@/components/biz/home/BizBoardCard.vue';
import BizGuestBanner from '@/components/biz/guest/BizGuestBanner.vue';
import BizGuestLogin from '@/components/biz/guest/BizGuestLogin.vue';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard.js';
import { showPreparing } from '@/composable/utils/alertUtil.js';
import { BANNERS, INTRO_TABS, PROMOTIONS } from '@/composable/utils/biz-guest.js';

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
