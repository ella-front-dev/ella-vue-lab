<template>
  <div class="biz-home-card biz-status">
    <p class="biz-home-card-title title-18">공고·지원자 현황</p>

    <ul class="biz-status-stats">
      <li v-for="stat in stats" :key="stat.label">
        <span class="title-14">{{ stat.label }}</span>
        <strong class="title-20 text-primary-900">{{ stat.value.toLocaleString() }}</strong>
      </li>
    </ul>

    <div v-if="summary?.recentJob" class="biz-status-recent">
      <span class="biz-home-chip txt-12 text-bold">최근 등록한 공고</span>
      <router-link :to="detailOf(summary.recentJob.jobId)" class="biz-status-tit title-18">
        {{ summary.recentJob.title }}
      </router-link>
      <div class="biz-status-recent-foot">
        <ul class="biz-home-meta txt-12 text-gray-600">
          <li>공고 번호 : {{ summary.recentJob.jobId }}</li>
          <li>게재 기간 : {{ summary.recentJob.startDate }} ~ {{ summary.recentJob.closeDate }}</li>
        </ul>
        <v-btn class="btn _primary _size40" variant="flat" :loading="reposting" @click="onRepost">재등록하기</v-btn>
      </div>
    </div>

    <div class="biz-status-tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab.status"
        type="button"
        role="tab"
        class="title-14"
        :aria-selected="status === tab.status"
        :class="{ on: status === tab.status }"
        @click="changeTab(tab.status)"
      >
        {{ tab.name }} <span class="text-primary-900">({{ counts[tab.status] ?? 0 }})</span>
      </button>
    </div>

    <ul v-if="jobs.length" class="biz-status-jobs">
      <li v-for="job in jobs" :key="job.jobId">
        <div class="biz-status-job-info">
          <router-link :to="detailOf(job.jobId)" class="biz-status-tit title-14">{{ job.title }}</router-link>
          <ul class="biz-home-meta txt-12 text-gray-600">
            <li>{{ job.categoryName }}</li>
            <li>공고 번호 : {{ job.jobId }}</li>
            <li>게재 기간 : {{ job.startDate }} ~ {{ job.closeDate }}</li>
          </ul>
        </div>
        <div class="biz-status-job-count">
          <p class="txt-12 text-gray-600">
            조회/지원<strong class="title-14 text-primary-900">{{ job.viewCount }} / {{ job.applicantCount }}</strong>
          </p>
          <p class="txt-12 text-gray-600">
            미열람<strong class="title-14 text-primary-900">{{ job.unreadCount }}</strong>
          </p>
        </div>
      </li>
    </ul>
    <p v-else-if="loaded" class="list-empty txt-14">{{ status === 'OPEN' ? '진행 중인' : '대기 중인' }} 공고가 없어요.</p>

    <div class="biz-home-more-wrap">
      <v-btn class="btn-link _size12 _gray-600 no-line _arrow" variant="text" @click="showPreparing">공고 더 보기</v-btn>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import Path from '@/paths/routingPath.js';
import { actionBizJobs, actionRepostJob } from '@/composable/actions/useBiz.js';
import { showAlert, showFail, showPreparing } from '@/composable/utils/alertUtil.js';

const props = defineProps({
  // { stats: { openJobCount, applicantCount, unreadCount }, recentJob }
  summary: { type: Object, default: null },
});
// 재등록처럼 현황 숫자가 바뀌었을 때 화면에 다시 불러 달라고 알린다
const emit = defineEmits(['changed']);

const TABS = [
  { status: 'OPEN', name: '진행 중' },
  { status: 'WAIT', name: '대기 중' },
];
const LIST_SIZE = 3;

const status = ref('OPEN');
const jobs = ref([]);
const counts = reactive({});
const loaded = ref(false);
const reposting = ref(false);

const stats = computed(() => [
  { label: '진행 중 공고', value: props.summary?.stats.openJobCount ?? 0 },
  { label: '총 지원자', value: props.summary?.stats.applicantCount ?? 0 },
  { label: '미열람 지원자', value: props.summary?.stats.unreadCount ?? 0 },
]);

const detailOf = jobId => ({ path: Path.job.detail, query: { jobId } });

// 탭을 빠르게 바꾸면 늦게 온 이전 응답은 버린다
let requestId = 0;

const loadJobs = async () => {
  const myId = ++requestId;
  try {
    const result = await actionBizJobs({ status: status.value, size: LIST_SIZE });
    if (myId !== requestId) return;
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    jobs.value = result.data.list;
    Object.assign(counts, result.data.counts);
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    loaded.value = true;
  }
};

const changeTab = value => {
  if (status.value === value) return;
  status.value = value;
  loadJobs();
};

const onRepost = async () => {
  const { jobId } = props.summary.recentJob;
  const confirmed = await showAlert({
    type: 'confirm',
    contents: ['같은 내용으로 오늘부터 30일 동안 게재할까요?'],
    confirmText: '재등록',
  });
  if (!confirmed) return;
  reposting.value = true;
  try {
    const result = await actionRepostJob(jobId);
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    await showAlert({ contents: [`재등록했어요. (공고 번호 ${result.data.jobId})`] });
    emit('changed');
    loadJobs();
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    reposting.value = false;
  }
};

onMounted(loadJobs);
</script>
