<template>
  <div class="biz-home-card biz-status">
    <p class="biz-home-card-title title-18">공고·지원자 현황</p>

    <ul class="biz-status-stats">
      <li v-for="stat in stats" :key="stat.key">
        <component :is="hasTarget(stat.target) ? RouterLink : 'div'" class="biz-target" v-bind="targetAttrs(stat.target)">
          <span class="title-14">{{ stat.label }}</span>
          <strong class="title-20 text-primary-900">{{ stat.value.toLocaleString() }}</strong>
        </component>
      </li>
    </ul>

    <div class="biz-status-recent">
      <template v-if="recent.case === 'RECENT'">
        <span class="biz-home-chip txt-12 text-bold">최근 진행한 공고</span>
        <p v-if="recent.job.isDraft" class="biz-status-tit title-18">{{ recent.job.title }}</p>
        <router-link v-else :to="detailOf(recent.job.id)" class="biz-status-tit title-18">{{ recent.job.title }}</router-link>
        <div class="biz-status-recent-foot">
          <ul class="biz-home-meta txt-12 text-gray-600">
            <li>{{ recent.job.isDraft ? '임시저장 번호' : '공고 번호' }} : {{ recent.job.no }}</li>
            <li v-if="recent.job.period">게재 기간 : {{ recent.job.period }}</li>
          </ul>
          <eds-button v-if="recent.button.target === TARGET.JOB_REPOST || hasTarget(recent.button.target)" class="btn _primary _size40" :loading="busy" @click="onRecentButton">{{ recent.button.label }}</eds-button>
        </div>
      </template>
      <div v-else class="biz-status-recent-foot">
        <p class="txt-14 text-gray-600">{{ recent.message }}</p>
        <eds-button v-if="hasTarget(recent.button.target)" class="btn _primary _size40" @click="go(recent.button.target)">{{ recent.button.label }}</eds-button>
      </div>
    </div>

    <div class="biz-status-tabs" role="tablist">
      <button
        v-for="tab in TABS"
        :key="tab"
        type="button"
        role="tab"
        class="title-14"
        :aria-selected="active === tab"
        :class="{ on: active === tab }"
        @click="active = tab"
      >
        {{ tabs[tab].label }}
      </button>
    </div>

    <ul class="biz-status-jobs">
      <li v-for="item in current.items" :key="item.jobId">
        <div class="biz-status-job-info">
          <router-link :to="detailOf(item.jobId)" class="biz-status-tit title-14">{{ item.title }}</router-link>
          <ul class="biz-home-meta txt-12 text-gray-600">
            <li>{{ item.productLine }}</li>
            <li>공고 번호 : {{ item.no }}</li>
            <li>게재 기간 : {{ item.period }}</li>
            <li v-for="line in item.deposit" :key="line">{{ line }}</li>
          </ul>
        </div>
        <div v-if="active === 'ing'" class="biz-status-job-count">
          <p class="txt-12 text-gray-600">
            조회/지원<strong class="title-14 text-primary-900">{{ item.viewCount }} / {{ item.applicantCount }}</strong>
          </p>
          <p class="txt-12 text-gray-600">
            미열람<strong class="title-14 text-primary-900">{{ item.unreadCount }}</strong>
          </p>
        </div>
        <eds-button v-else-if="item.button && (item.button.action !== 'NAVIGATE' || hasTarget(item.button.target))" class="btn _secondary _size32" @click="onWaitButton(item)">
          {{ item.button.label }}
        </eds-button>
      </li>
      <li v-if="current.registGuide && hasTarget(current.registGuide.target)" class="biz-status-guide">
        <button type="button" class="txt-14 text-gray-600" @click="go(current.registGuide.target)">{{ current.registGuide.text }}</button>
      </li>
    </ul>

    <div v-if="hasTarget(current.moreTarget)" class="biz-home-more-wrap">
      <eds-button variant="ghost" class="btn-link _size12 _gray-600 no-line _arrow" @click="go(current.moreTarget)">공고 더 보기</eds-button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';
import { actionPublishJob, actionRepostJob } from '@/composable/actions/useBiz.js';
import { showAlert, showFail } from '@/composable/utils/alertUtil.js';
import { HOME_MSG, MSG } from '@/composable/utils/biz-home/messages.js';
import { goTarget, hasTarget, TARGET, targetAttrs } from '@/composable/utils/biz-home/targets.js';

const props = defineProps({
  // buildSummary().stats: [{ key, label, value, target }]
  stats: { type: Array, required: true },
  // selectRecentJob 결과
  recent: { type: Object, required: true },
  // buildJobTabs 결과: { ing, wait }
  tabs: { type: Object, required: true },
});
// 재등록·즉시 게재처럼 숫자가 바뀌었을 때 화면에 다시 불러 달라고 알린다
const emit = defineEmits(['changed']);

const TABS = ['ing', 'wait'];
const router = useRouter();
const active = ref('ing');
const busy = ref(false);
const current = computed(() => props.tabs[active.value]);

const go = (target, newWindow) => goTarget(router, target, newWindow);
const detailOf = jobId => ({ path: Path.job.detail, query: { jobId } });

// 확인 → API → 알림 → 다시 불러오기. 취소하거나 실패하면 거기서 멈춘다
const runAction = async ({ confirm, call, done }) => {
  if (!(await showAlert(confirm))) return;
  busy.value = true;
  try {
    const result = await call();
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    await showAlert({ contents: [done(result.data)] });
    emit('changed');
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    busy.value = false;
  }
};

const onRecentButton = () => {
  const { target } = props.recent.button;
  if (target !== TARGET.JOB_REPOST) {
    go(target);
    return;
  }
  runAction({
    confirm: { type: 'confirm', contents: [HOME_MSG.repostConfirm], confirmText: HOME_MSG.repostConfirmText },
    call: () => actionRepostJob(props.recent.job.id),
    done: data => HOME_MSG.repostDone(data.jobId),
  });
};

const onWaitButton = item => {
  const { action, confirm, target, message } = item.button;
  if (action === 'PUBLISH_NOW') {
    runAction({
      confirm: { type: 'confirm', contents: [confirm], confirmText: HOME_MSG.publishConfirmText },
      call: () => actionPublishJob(item.jobId),
      done: () => MSG.publishDone,
    });
  } else if (action === 'NAVIGATE') go(target);
  else showAlert({ contents: [message] });
};
</script>
