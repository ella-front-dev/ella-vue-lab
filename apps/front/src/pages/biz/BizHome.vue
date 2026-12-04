<template>
  <section class="ly-contents biz-home-page">
    <template v-if="ready">
      <div class="cont-block-inner">
        <div class="biz-home-top" :class="{ 'no-promo': !home?.banner }">
          <biz-status-card v-if="home" class="area-status" :stats="home.summary.stats" :recent="home.recent" :tabs="home.tabs" @changed="reload" />
          <biz-banner v-if="home?.banner" class="area-promo" :banner="home.banner" />
          <biz-product-card class="area-product" :products="home?.summary.products" />
          <biz-company-card class="area-company" :company="home?.company" :consultant="home?.consultant" />
          <biz-talent-card class="area-talent" :talents="home?.talents" />
        </div>

        <div class="biz-home-banners">
          <button type="button" class="banner-green" @click="showPreparing">
            <strong class="title-20">작은 가게 채용도 빠르게</strong>
            <span class="txt-14 text-gray-600">첫 공고를 등록하면 상품 할인 혜택을 드려요</span>
            <app-icon :path="mdiStorefrontOutline" :size="44" />
          </button>
          <button type="button" class="banner-purple" @click="showPreparing">
            <strong class="title-20">공고 등록 전에 꼭 확인해 주세요</strong>
            <span class="txt-14 text-gray-600">등록 기준에 맞지 않는 공고는 게재되지 않아요</span>
            <app-icon :path="mdiAlertCircleOutline" :size="44" />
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
              <eds-badge variant="info" class="flag _primary">등록 도우미</eds-badge>
              <span class="txt-16 text-gray-600">공고 등록이 어렵다면<br /><strong class="text-gray-900">등록 도우미</strong>를 찾아 주세요</span>
            </button>
            <button type="button" class="side-pink" @click="showPreparing">
              <span class="txt-16 text-gray-600">채용 <strong class="text-gray-900">소식지 보기</strong></span>
              <app-icon :path="mdiArrowRight" :size="18" />
            </button>
          </div>
        </div>
      </div>
    </template>
    <biz-coachmark v-if="showCoachmark" @close="onCoachmarkClose" />
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { mdiAlertCircleOutline, mdiArrowRight, mdiStorefrontOutline } from '@mdi/js';
import { EdsBadge } from '@ella-ds/vue';
import AppIcon from '@/components/common/AppIcon.vue';
import useCommonStore from '@/stores/useCommonStore.js';
import BizStatusCard from '@/components/biz/home/BizStatusCard.vue';
import BizBanner from '@/components/biz/home/BizBanner.vue';
import BizCoachmark from '@/components/biz/home/BizCoachmark.vue';
import BizCompanyCard from '@/components/biz/home/BizCompanyCard.vue';
import BizProductCard from '@/components/biz/home/BizProductCard.vue';
import BizTalentCard from '@/components/biz/home/BizTalentCard.vue';
import BizBoardCard from '@/components/biz/home/BizBoardCard.vue';
import BizGuide from '@/components/biz/home/BizGuide.vue';
import { actionBizCompany, actionBizDrafts, actionBizJobs, actionBizResumes } from '@/composable/actions/useBiz.js';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard.js';
import { showFail, showPreparing } from '@/composable/utils/alertUtil.js';
import { selectBanner } from '@/composable/utils/biz-home/banner.js';
import {
  coachmarkCookieExpires,
  hasDontShowCookie,
  isCoachmarkClosed,
  markCoachmarkClosed,
  saveDontShowCookie,
  shouldShowCoachmark,
} from '@/composable/utils/biz-home/coachmark.js';
import { DEFAULT_MANAGER } from '@/composable/utils/biz-home/config.js';
import { resolveConsultant } from '@/composable/utils/biz-home/consultant.js';
import { buildJobTabs } from '@/composable/utils/biz-home/jobTabs.js';
import { isIngJob } from '@/composable/utils/biz-home/rules.js';
import { selectRecentJob } from '@/composable/utils/biz-home/recentJob.js';
import { buildSummary } from '@/composable/utils/biz-home/summary.js';
import { pickTalents } from '@/composable/utils/biz-home/talent.js';
import { timeOf } from '@/composable/utils/biz-home/text.js';

const commonStore = useCommonStore();

const ready = ref(false);
// 화면에 그릴 값 모음. 불러오기에 실패하면 null
const home = ref(null);
const notices = ref([]);
const faqs = ref([]);
const showCoachmark = ref(false);
const coachmarkExpires = ref(null);
// 이 화면에서 한 번 보여 준 뒤에는 다시 불러와도 다시 띄우지 않는다
let coachmarkChecked = false;

// 결과가 성공이면 data, 아니면 null. 한 영역이 실패해도 나머지는 보여 준다
const dataOf = settled => (settled.status === 'fulfilled' && settled.value?.code === '0000' ? settled.value.data : null);

const sumOf = (list, key) => list.reduce((total, item) => total + item[key], 0);

// 원본 데이터 → 영역별 화면 값 (판단은 biz-home 순수 함수가 한다)
const buildHome = ({ company, jobs, drafts, resumes }, now) => {
  const ingJobs = jobs.filter(job => isIngJob(job, now));
  const waitJobs = jobs.filter(job => job.status === 'WAIT');
  const latestJob = [...jobs].sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt) || b.jobId - a.jobId)[0] ?? null;
  const excludeIds = new Set([...resumes.appliedIds, ...resumes.viewedIds]);

  return {
    company,
    banner: selectBanner({ ...company, jobs, unreadApplicants: sumOf(ingJobs, 'unreadCount') }, now, Math.random),
    summary: buildSummary({ jobs, passes: company.passes, coupons: company.coupons }, now),
    recent: selectRecentJob(jobs, drafts, now),
    tabs: buildJobTabs(ingJobs, waitJobs),
    consultant: resolveConsultant(company.member, jobs, DEFAULT_MANAGER),
    talents: pickTalents(resumes.list, company, latestJob, excludeIds, Math.random),
  };
};

const loadAll = async () => {
  const results = await Promise.allSettled([
    actionBizCompany(),
    actionBizJobs({ status: 'ALL', size: 0 }),
    actionBizDrafts(),
    actionBizResumes(),
    actionNoticeList({ size: 5 }),
    actionFaqList({ size: 5 }),
  ]);
  const [company, jobData, draftData, resumeData, noticeData, faqData] = results.map(dataOf);
  notices.value = (noticeData?.list ?? []).map(n => ({ id: n.noticeId, text: n.title, date: n.createdAt }));
  faqs.value = (faqData?.list ?? []).map(f => ({ id: f.faqId, text: f.question }));

  // 회사 정보와 공고가 있어야 홈을 그릴 수 있다. 임시저장·이력서는 없으면 빈 값으로
  if (company && jobData) {
    const now = new Date();
    home.value = buildHome(
      {
        company,
        jobs: jobData.list,
        drafts: draftData?.list ?? [],
        resumes: resumeData ?? { list: [], appliedIds: [], viewedIds: [] },
      },
      now,
    );
    coachmarkExpires.value = coachmarkCookieExpires(company.firstJobRegisteredAt, now);
    if (!coachmarkChecked) {
      coachmarkChecked = true;
      showCoachmark.value = shouldShowCoachmark(company.firstJobRegisteredAt, hasDontShowCookie(), now) && !isCoachmarkClosed();
    }
  } else {
    home.value = null;
  }

  // 실패한 첫 번째 결과의 메시지만 보여 준다 (알림이 여러 번 뜨지 않게)
  const failed = results.find(r => !dataOf(r));
  if (failed) showFail(failed.status === 'fulfilled' ? failed.value : failed.reason?.response?.data);
};

const reload = async () => {
  commonStore.setLoading(true);
  try {
    await loadAll();
  } finally {
    commonStore.setLoading(false);
  }
};

const onCoachmarkClose = dontShow => {
  showCoachmark.value = false;
  if (dontShow) saveDontShowCookie(coachmarkExpires.value);
  else markCoachmarkClosed();
};

onMounted(async () => {
  await reload();
  ready.value = true;
});
</script>
