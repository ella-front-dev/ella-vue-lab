<template>
  <div class="biz-home-card biz-status">
    <div class="biz-home-card-head">
      <p class="title-18">공고 관리</p>
      <eds-button v-if="hasTarget(TARGET.JOB_REGIST)" size="sm" @click="go(TARGET.JOB_REGIST)">공고 등록</eds-button>
    </div>

    <div class="biz-status-tabs" role="tablist" aria-label="공고 상태">
      <button
        v-for="tab in TABS"
        :id="`biz-status-tab-${tab}`"
        :key="tab"
        type="button"
        role="tab"
        class="title-14"
        :aria-selected="active === tab"
        :aria-controls="active === tab ? `biz-status-panel-${tab}` : undefined"
        :tabindex="active === tab ? 0 : -1"
        :class="{ on: active === tab }"
        @click="active = tab"
        @keydown.left.prevent="move(-1)"
        @keydown.right.prevent="move(1)"
        @keydown.home.prevent="select(TABS[0])"
        @keydown.end.prevent="select(TABS[TABS.length - 1])"
      >
        {{ tabs[tab].label }}
      </button>
    </div>

    <div :id="`biz-status-panel-${active}`" class="biz-status-panel" role="tabpanel" :aria-labelledby="`biz-status-tab-${active}`">
      <table v-if="active === 'ing' && current.items.length" class="biz-status-table">
        <thead>
          <tr>
            <th scope="col" class="txt-12">공고</th>
            <th scope="col" class="txt-12 num">조회</th>
            <th scope="col" class="txt-12 num">지원</th>
            <th scope="col" class="txt-12 num">미열람</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in current.items" :key="item.jobId">
            <td>
              <router-link :to="detailOf(item.jobId)" class="biz-status-tit title-14">{{ item.title }}</router-link>
              <span class="txt-12 text-gray-600">{{ item.period }} · {{ item.productLine }}</span>
            </td>
            <td class="txt-14 num">{{ item.viewCount.toLocaleString() }}</td>
            <td class="txt-14 num">{{ item.applicantCount.toLocaleString() }}</td>
            <!-- 미열람이 있으면 색과 굵기를 함께 바꾼다 -->
            <td class="txt-14 num" :class="{ 'is-unread': item.unreadCount > 0 }">{{ item.unreadCount.toLocaleString() }}</td>
          </tr>
        </tbody>
      </table>

      <ul v-else-if="active === 'wait' && current.items.length" class="biz-status-jobs">
        <li v-for="item in current.items" :key="item.jobId">
          <div class="biz-status-job-info">
            <router-link :to="detailOf(item.jobId)" class="biz-status-tit title-14">{{ item.title }}</router-link>
            <span class="txt-12 text-gray-600">{{ item.period }} · {{ item.productLine }}</span>
          </div>
          <eds-button v-if="item.deposit" variant="secondary" size="sm" @click="depositLines = item.deposit">입금 안내</eds-button>
          <eds-button
            v-else-if="item.button && (item.button.action !== 'NAVIGATE' || hasTarget(item.button.target))"
            variant="secondary"
            size="sm"
            :loading="busy"
            @click="onWaitButton(item)"
          >
            {{ item.button.label }}
          </eds-button>
        </li>
      </ul>

      <button v-if="current.registGuide && hasTarget(current.registGuide.target)" type="button" class="biz-status-guide txt-14 text-gray-600" @click="go(current.registGuide.target)">
        {{ current.registGuide.text }}
      </button>
    </div>

    <div v-if="hasTarget(current.moreTarget) && current.count > current.items.length" class="biz-home-more-wrap">
      <router-link v-bind="linkAttrs(current.moreTarget)" class="biz-home-more txt-13">공고 전체 보기</router-link>
    </div>

    <eds-dialog :open="!!depositLines" title="입금 안내" @close="depositLines = null">
      <p v-for="line in depositLines?.slice(1)" :key="line" class="txt-14">{{ line }}</p>
      <template #footer>
        <eds-button full-width @click="depositLines = null">확인</eds-button>
      </template>
    </eds-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, type PropType } from 'vue';
import type { AxiosError } from 'axios';
import { useRouter } from 'vue-router';
import { EdsButton, EdsDialog } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
import { actionPublishJob } from '@/composable/actions/useBiz';
import { showAlert, showFail } from '@/composable/utils/alertUtil';
import { HOME_MSG, MSG } from '@/features/biz-home/shared/messages';
import { goTarget, hasTarget, TARGET, targetAttrs, type Target } from '@/features/biz-home/shared/targets';
import type { ApiResponse } from '@/types';
import type { IngJobItem, JobTab, WaitButton, WaitJobItem } from './jobTabs';

type TabKey = 'ing' | 'wait';

const props = defineProps({
  // buildJobTabs 결과
  tabs: { type: Object as PropType<{ ing: JobTab<IngJobItem>; wait: JobTab<WaitJobItem> }>, required: true },
});
// 즉시 게재처럼 숫자가 바뀌었을 때 화면에 다시 불러 달라고 알린다
const emit = defineEmits<{ changed: [] }>();

const TABS: TabKey[] = ['ing', 'wait'];
const router = useRouter();
const active = ref<TabKey>('ing');
// 즉시 게재처럼 API를 부르는 동안 버튼을 불러오는 중으로
const busy = ref(false);
// 입금 안내 대화상자에 보여 줄 줄 (jobTabs의 item.deposit: [제목, 금액, 계좌]). null이면 닫힘
const depositLines = ref<string[] | null>(null);
const current = computed(() => props.tabs[active.value] as JobTab<IngJobItem & WaitJobItem>);

const go = (target: Target, newWindow?: boolean) => goTarget(router, target, newWindow);
// router-link는 갈 화면이 있을 때만 그리므로(hasTarget) to가 있다
const linkAttrs = (target: Target) => targetAttrs(target) as { to: string };
const detailOf = (jobId: number) => ({ path: Path.job.detail, query: { jobId } });

// 탭에서 좌우 화살표·Home·End로 옮긴다 (선택한 탭으로 포커스도 옮긴다). 패널은 선택한 탭 것만 그리므로 aria-controls도 선택한 탭에만 단다
const select = (tab: TabKey) => {
  active.value = tab;
  document.getElementById(`biz-status-tab-${tab}`)?.focus();
};
const move = (step: number) => select(TABS[(TABS.indexOf(active.value) + step + TABS.length) % TABS.length]);

// 확인 → API → 알림 → 다시 불러오기. 취소하거나 실패하면 거기서 멈춘다
async function runAction<T>({ confirm, call, done }: {
  confirm: Parameters<typeof showAlert>[0];
  call: () => Promise<ApiResponse<T> | undefined>;
  done: (data: T | undefined) => string;
}) {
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
    showFail((e as AxiosError<ApiResponse>).response?.data);
  } finally {
    busy.value = false;
  }
}

const onWaitButton = (item: WaitJobItem) => {
  // 버튼이 있는 항목만 부른다. 경우별 값을 한 번에 꺼내려고 합친 모양으로 본다
  const { action, confirm, target, message } = item.button as { action: WaitButton['action']; confirm?: string; target?: Target; message?: string };
  if (action === 'PUBLISH_NOW') {
    runAction({
      confirm: { type: 'confirm', contents: [confirm as string], confirmText: HOME_MSG.publishConfirmText },
      call: () => actionPublishJob(item.jobId),
      done: () => MSG.publishDone,
    });
  } else if (action === 'NAVIGATE') go(target as Target);
  else showAlert({ contents: [message as string] });
};
</script>
