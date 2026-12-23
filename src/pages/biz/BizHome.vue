<template>
  <section class="ly-contents biz-home-page">
    <template v-if="ready">
      <div class="cont-block-inner">
        <div class="biz-home-top">
          <div class="biz-home-col biz-home-col-main">
            <biz-todo-card v-if="home" :todos="home.todos" />
            <biz-status-card v-if="home" class="biz-home-grow" :tabs="home.tabs" @changed="reload" />
          </div>
          <div class="biz-home-col biz-home-col-side">
            <biz-company-card :company="home?.company" :consultant="home?.consultant" />
            <biz-product-card :products="home?.summary.products" />
            <biz-banner v-if="home?.banners.length" class="biz-home-grow" :banners="home.banners" />
          </div>
        </div>
        <biz-talent-card class="biz-home-talent" :talents="home?.talents" />
      </div>

      <div class="cont-block-inner">
        <div class="biz-home-boards">
          <biz-board-card title="공지사항" type="notice" :items="notices" />
          <biz-board-card title="자주하는 질문" type="faq" :items="faqs" />
        </div>
      </div>
    </template>
    <biz-coachmark v-if="showCoachmark" @close="onCoachmarkClose" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { BizJobsData, Company, Faq, Job, ListData, Notice, ResumesData } from '@/types';
import type { BoardItem } from '@/features/biz-home/board/BizBoardCard.vue';
import useCommonStore from '@/stores/useCommonStore';
import BizStatusCard from '@/features/biz-home/job-summary/BizStatusCard.vue';
import BizTodoCard from '@/features/biz-home/job-summary/BizTodoCard.vue';
import BizBanner from '@/features/biz-home/banner/BizBanner.vue';
import BizCoachmark from '@/features/biz-home/coachmark/BizCoachmark.vue';
import BizCompanyCard from '@/features/biz-home/company/BizCompanyCard.vue';
import BizProductCard from '@/features/biz-home/company/BizProductCard.vue';
import BizTalentCard from '@/features/biz-home/talent/BizTalentCard.vue';
import BizBoardCard from '@/features/biz-home/board/BizBoardCard.vue';
import { actionBizCompany, actionBizJobs, actionBizResumes } from '@/composable/actions/useBiz';
import { actionFaqList, actionNoticeList } from '@/composable/actions/useBoard';
import { showFail } from '@/composable/utils/alertUtil';
import { dataOf, firstFailure } from '@/features/biz-home/partial-load/partialLoad';
import { listBanners } from '@/features/biz-home/banner/banner';
import {
  coachmarkCookieExpires,
  hasDontShowCookie,
  isCoachmarkClosed,
  markCoachmarkClosed,
  saveDontShowCookie,
  shouldShowCoachmark,
} from '@/features/biz-home/coachmark/coachmark';
import { DEFAULT_MANAGER } from '@/features/biz-home/shared/config';
import { resolveConsultant } from '@/features/biz-home/company/consultant';
import { buildJobTabs } from '@/features/biz-home/job-summary/jobTabs';
import { isIngJob } from '@/features/biz-home/shared/rules';
import { buildSummary } from '@/features/biz-home/job-summary/summary';
import { buildTodos } from '@/features/biz-home/job-summary/todo';
import { pickTalents } from '@/features/biz-home/talent/talent';
import { timeOf } from '@/features/biz-home/shared/text';

const commonStore = useCommonStore();

const ready = ref(false);
// 화면에 그릴 값 모음. 불러오기에 실패하면 null
const home = ref<ReturnType<typeof buildHome> | null>(null);
const notices = ref<BoardItem[]>([]);
const faqs = ref<BoardItem[]>([]);
const showCoachmark = ref(false);
const coachmarkExpires = ref<Date | null>(null);
// 이 화면에서 한 번 보여 준 뒤에는 다시 불러와도 다시 띄우지 않는다
let coachmarkChecked = false;

const sumOf = (list: Job[], key: 'unreadCount') => list.reduce((total, item) => total + item[key], 0);

// 원본 데이터 → 영역별 화면 값 (판단은 biz-home 순수 함수가 한다)
const buildHome = ({ company, jobs, resumes }: { company: Company; jobs: Job[]; resumes: ResumesData }, now: Date) => {
  const ingJobs = jobs.filter(job => isIngJob(job, now));
  const waitJobs = jobs.filter(job => job.status === 'WAIT');
  const latestJob = [...jobs].sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt) || b.jobId - a.jobId)[0] ?? null;
  const excludeIds = new Set([...resumes.appliedIds, ...resumes.viewedIds]);

  return {
    company,
    banners: listBanners({ ...company, jobs, unreadApplicants: sumOf(ingJobs, 'unreadCount') }, now, Math.random),
    todos: buildTodos(jobs, now),
    summary: buildSummary({ jobs, passes: company.passes, coupons: company.coupons }, now),
    tabs: buildJobTabs(ingJobs, waitJobs),
    consultant: resolveConsultant(company.member, jobs, DEFAULT_MANAGER),
    talents: pickTalents(resumes.list, company, latestJob, excludeIds, Math.random),
  };
};

const loadAll = async () => {
  const results = await Promise.allSettled([
    actionBizCompany(),
    actionBizJobs({ status: 'ALL', size: 0 }),
    actionBizResumes(),
    actionNoticeList({ size: 5 }),
    actionFaqList({ size: 5 }),
  ]);
  // 응답마다 data 모양이 달라 자리별 타입을 적어 둔다
  const [company, jobData, resumeData, noticeData, faqData] = (results as PromiseSettledResult<unknown>[]).map(r => dataOf(r as Parameters<typeof dataOf>[0])) as [
    Company | null,
    BizJobsData | null,
    ResumesData | null,
    ListData<Notice> | null,
    ListData<Faq> | null,
  ];
  notices.value = (noticeData?.list ?? []).map(n => ({ id: n.noticeId, text: n.title, date: n.createdAt }));
  faqs.value = (faqData?.list ?? []).map(f => ({ id: f.faqId, text: f.question }));

  // 회사 정보와 공고가 있어야 홈을 그릴 수 있다. 이력서는 없으면 빈 값으로
  if (company && jobData) {
    const now = new Date();
    home.value = buildHome(
      {
        company,
        jobs: jobData.list,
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

  // 한 영역이 실패해도 나머지는 그린 채로, 첫 실패 메시지만 알린다 (알림이 여러 번 뜨지 않게)
  if (results.some(r => !dataOf(r as Parameters<typeof dataOf>[0]))) showFail(firstFailure(results as Parameters<typeof firstFailure>[0]));
};

const reload = async () => {
  commonStore.setLoading(true);
  try {
    await loadAll();
  } finally {
    commonStore.setLoading(false);
  }
};

const onCoachmarkClose = (dontShow: boolean) => {
  showCoachmark.value = false;
  // 만료일을 읽을 수 없으면(null) 전환 전처럼 그대로 넘긴다
  if (dontShow) saveDontShowCookie(coachmarkExpires.value as Date);
  else markCoachmarkClosed();
};

onMounted(async () => {
  await reload();
  ready.value = true;
});
</script>
