<template>
  <div class="lab-demo-box">
    <fieldset class="lab-demo-controls">
      <legend>가짜 API 응답 정하기</legend>
      <eds-select
        v-for="area in AREAS"
        :key="area.key"
        v-model="modes[area.key]"
        :label="`${area.label} (${area.required ? '필수' : '선택'})`"
        :options="MODE_OPTIONS"
        size="sm"
      />
    </fieldset>

    <div class="lab-demo-actions">
      <eds-button variant="secondary" :loading="busy && way === 'first'" :disabled="busy" @click="run('first')">원본 첫 구현</eds-button>
      <eds-button variant="secondary" :loading="busy && way === 'fixed'" :disabled="busy" @click="run('fixed')">원본 수정 후</eds-button>
      <eds-button :loading="busy && way === 'current'" :disabled="busy" @click="run('current')">현재 방식</eds-button>
    </div>
    <p class="lab-muted">
      원본 첫 구현 = Promise.all + [다시 시도]만 + 불러오기 전에도 "공고 없음" 판단, 원본 수정 후 = 버튼 2개 + 불러온 뒤에만 판단, 현재 = Promise.allSettled + 필수/선택 영역.
    </p>

    <section class="lab-demo-screen" aria-live="polite" aria-label="결과 화면">
      <p class="lab-demo-screen-title">
        결과 화면
        <eds-badge v-if="way" variant="neutral">{{ WAY_LABEL[way] }}</eds-badge>
      </p>

      <!-- 함정: 불러오는 중에도 비어 있다는 이유로 안내가 보이는지 -->
      <p v-if="emptyGuide" class="lab-demo-warn">
        아직 등록한 공고가 없어요. 첫 공고를 등록해 보세요!
        <span v-if="!loaded || failed" class="lab-demo-note">← 잘못 뜬 안내 ({{ loaded ? '실패해서 비어 있음' : '아직 불러오는 중' }})</span>
      </p>

      <p v-if="left" class="lab-demo-note">메인으로 이동했다 (데모라 실제로 이동하지 않음)</p>
      <p v-if="busy" class="lab-muted">불러오는 중…</p>

      <template v-else-if="loaded">
        <div v-if="failed" class="lab-demo-alert" role="alert">
          <p>화면 정보를 불러오지 못했어요. (실패: {{ failedLabels }})</p>
          <p v-if="way !== 'current'" class="lab-demo-note">성공한 영역도 모두 버리고 빈 화면 위에 안내만 띄운다</p>
          <div class="lab-demo-actions">
            <eds-button v-for="act in actions" :key="act.key" size="sm" :variant="act.key === 'retry' ? 'primary' : 'secondary'" @click="onAction(act.key)">
              {{ act.label }}
            </eds-button>
          </div>
          <p v-if="retryCount" class="lab-demo-note">다시 시도 {{ retryCount }}번째{{ way === 'first' && retryCount >= 2 ? ' — 계속 실패하면 이 안내에서 빠져나갈 수 없다' : '' }}</p>
        </div>

        <ul v-if="!failed" class="lab-demo-areas">
          <li v-for="area in AREAS" :key="area.key">
            <strong>{{ area.label }}</strong>:
            <span v-if="data[area.key as AreaKey]">{{ describe(area.key) }}</span>
            <span v-else class="lab-demo-note">이 영역만 비움 (불러오지 못함)</span>
          </li>
        </ul>
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { EdsBadge, EdsButton, EdsSelect } from '@ella-ds/vue';
import { AREAS, failDialogActions, loadAllOrNothing, loadSettled, makeFakeApi, showsEmptyGuide, type AreaKey, type LoadedData } from './parallel-load';

type Way = '' | 'first' | 'fixed' | 'current';

const MODE_OPTIONS = [
  { value: 'ok', label: '성공' },
  { value: 'fail', label: '실패 응답' },
  { value: 'throw', label: '네트워크 오류' },
  { value: 'slow', label: '느리게 성공' },
];
const WAY_LABEL: Record<string, string> = { first: '원본 첫 구현', fixed: '원본 수정 후', current: '현재 방식' };
const REQUIRED = AREAS.filter(a => a.required).map(a => a.key);

const modes = reactive<Record<string, string>>(Object.fromEntries(AREAS.map(a => [a.key, 'ok'])));
const way = ref<Way>('');
const busy = ref(false);
const loaded = ref(false);
const failed = ref(false);
const failedKeys = ref<string[]>([]);
const data = ref<LoadedData>({});
const retryCount = ref(0);
const left = ref(false);

const actions = computed(() => failDialogActions(way.value === 'first' ? 'retryOnly' : 'retryOrLeave'));
const failedLabels = computed(() => failedKeys.value.map(k => AREAS.find(a => a.key === k)?.label ?? k).join(', '));
const emptyGuide = computed(() =>
  Boolean(way.value) && showsEmptyGuide({ loaded: loaded.value, failed: failed.value, jobs: data.value.jobs }, { guard: way.value !== 'first' }),
);

// 그린 영역(data에 값이 있는 것)만 부른다
const describe = (key: string) => {
  if (key === 'company') return data.value.company!.name;
  const value = data.value[key as Exclude<AreaKey, 'company'>]!;
  return value.list.length ? value.list.join(', ') : '0건';
};

const load = async () => {
  busy.value = true;
  loaded.value = false;
  data.value = {};
  const calls = Object.fromEntries(AREAS.map(a => [a.key, makeFakeApi(a.key, modes[a.key])]));
  const result = way.value === 'current' ? await loadSettled(calls, REQUIRED) : await loadAllOrNothing(calls);
  failed.value = result.failed;
  failedKeys.value = result.failedKeys;
  data.value = result.data;
  loaded.value = true;
  busy.value = false;
};

const run = async (next: Way) => {
  way.value = next;
  retryCount.value = 0;
  left.value = false;
  await load();
};

const onAction = async (key: string) => {
  if (key === 'leave') {
    left.value = true;
    failed.value = false;
    loaded.value = false;
    way.value = '';
    return;
  }
  retryCount.value += 1;
  await load();
};
</script>
