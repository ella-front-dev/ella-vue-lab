<template>
  <section class="ly-contents biz-home-page">
    <template v-if="ready">
      <div class="cont-block-inner">
        <div class="biz-home-top">
          <biz-status-card class="area-status" :summary="summary" @changed="loadSummary" />

          <div class="biz-home-promo area-promo">
            <p class="txt-12">기간 한정 혜택</p>
            <p class="title-18">정액권 결제 시<br />게재 기간 2배!</p>
            <div class="promo-foot">
              <span class="txt-12">(일부 상품 제외)</span>
              <v-btn class="btn _white _size32" variant="flat" @click="showPreparing">상품 안내</v-btn>
            </div>
          </div>

          <biz-product-card class="area-product" :products="company?.products" />
          <biz-company-card class="area-company" :company="company" />
          <biz-talent-card class="area-talent" :talents="talents" />
        </div>

        <div class="biz-home-banners">
          <button type="button" class="banner-green" @click="showPreparing">
            <strong class="title-20">작은 가게 채용도 빠르게</strong>
            <span class="txt-14 text-gray-600">첫 공고를 등록하면 상품 할인 혜택을 드려요</span>
            <v-icon icon="mdi-storefront-outline" size="44" />
          </button>
          <button type="button" class="banner-purple" @click="showPreparing">
            <strong class="title-20">공고 등록 전에 꼭 확인해 주세요</strong>
            <span class="txt-14 text-gray-600">등록 기준에 맞지 않는 공고는 게재되지 않아요</span>
            <v-icon icon="mdi-alert-circle-outline" size="44" />
          </button>
        </div>
      </div>

      <biz-guide />

      <div class="cont-block-inner">
        <div class="biz-home-boards">
          <biz-board-card title="공지사항" type="notice" :items="notices" />
          <biz-board-card title="자주하는 질문" type="faq" :items="faqs" />
          <div class="biz-home-side">
            <button type="button" class="side-mint" @click="showPreparing">
              <v-chip class="flag _primary" size="small">등록 도우미</v-chip>
              <span class="txt-16 text-gray-600">공고 등록이 어렵다면<br /><strong class="text-gray-900">등록 도우미</strong>를 찾아 주세요</span>
            </button>
            <button type="button" class="side-pink" @click="showPreparing">
              <span class="txt-16 text-gray-600">채용 <strong class="text-gray-900">소식지 보기</strong></span>
              <v-icon icon="mdi-arrow-right" size="18" />
            </button>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import useCommonStore from '@/stores/useCommonStore.js';
import BizStatusCard from '@/components/biz/home/BizStatusCard.vue';
import BizCompanyCard from '@/components/biz/home/BizCompanyCard.vue';
import BizProductCard from '@/components/biz/home/BizProductCard.vue';
import BizTalentCard from '@/components/biz/home/BizTalentCard.vue';
import BizBoardCard from '@/components/biz/home/BizBoardCard.vue';
import BizGuide from '@/components/biz/home/BizGuide.vue';
import {
  actionBizCompany,
  actionBizSummary,
  actionRecommendTalents,
} from '@/composable/actions/useBiz.js';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard.js';
import { showFail, showPreparing } from '@/composable/utils/alertUtil.js';

const commonStore = useCommonStore();

const ready = ref(false);
const summary = ref(null);
const company = ref(null);
const talents = ref([]);
const notices = ref([]);
const faqs = ref([]);

// 결과가 성공이면 data, 아니면 null. 한 영역이 실패해도 나머지는 보여 준다
const dataOf = settled => (settled.status === 'fulfilled' && settled.value?.code === '0000' ? settled.value.data : null);

const loadSummary = async () => {
  try {
    const result = await actionBizSummary();
    if (result?.code === '0000') summary.value = result.data;
    else showFail(result);
  } catch (e) {
    showFail(e.response?.data);
  }
};

const loadAll = async () => {
  const results = await Promise.allSettled([
    actionBizSummary(),
    actionBizCompany(),
    actionRecommendTalents({ size: 6 }),
    actionNoticeList({ size: 5 }),
    actionFaqList({ size: 5 }),
  ]);
  const [summaryData, companyData, talentData, noticeData, faqData] = results.map(dataOf);
  summary.value = summaryData;
  company.value = companyData;
  talents.value = talentData?.list ?? [];
  notices.value = (noticeData?.list ?? []).map(n => ({ id: n.noticeId, text: n.title, date: n.createdAt }));
  faqs.value = (faqData?.list ?? []).map(f => ({ id: f.faqId, text: f.question }));

  // 실패한 첫 번째 결과의 메시지만 보여 준다 (알림이 여러 번 뜨지 않게)
  const failed = results.find(r => !dataOf(r));
  if (failed) showFail(failed.status === 'fulfilled' ? failed.value : failed.reason?.response?.data);
};

onMounted(async () => {
  commonStore.setLoading(true);
  try {
    await loadAll();
  } finally {
    ready.value = true;
    commonStore.setLoading(false);
  }
});
</script>
