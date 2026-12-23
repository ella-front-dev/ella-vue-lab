<template>
  <div class="lab-demo-box">
    <fieldset class="lab-demo-controls">
      <legend>기업 상황 정하기</legend>
      <eds-select v-model="certStatus" label="인증 상태" :options="CERT_OPTIONS" size="sm" />
      <eds-checkbox v-for="def in CASE_DEFS" :key="def.key" v-model="conds[def.key]" :label="def.label" />
      <eds-checkbox v-model="longText" label="긴 회사명·사유 (글자 수 줄임 확인)" />
    </fieldset>
    <div class="lab-demo-actions">
      <eds-button size="sm" variant="secondary" @click="reroll">다시 고르기 (현재 방식 무작위)</eds-button>
    </div>

    <section v-for="view in views" :key="view.id" class="lab-demo-screen" :aria-labelledby="`promo-${view.id}`">
      <h3 :id="`promo-${view.id}`" class="lab-demo-screen-title">{{ view.title }}</h3>
      <p class="lab-demo-note">{{ view.note }}</p>
      <p v-if="view.layout.mode === 'empty'" class="lab-muted">{{ view.layout.text }}</p>
      <template v-else>
        <p class="lab-demo-note">{{ view.list.length }}장 · {{ view.layout.mode === 'rolling' ? '롤링' : '한 장 고정' }}</p>
        <div class="lab-banner-list">
          <banner-card v-for="b in view.list" :key="b.key" :banner="b" />
        </div>
      </template>
    </section>

    <section class="lab-demo-screen" aria-labelledby="promo-guest">
      <h3 id="promo-guest" class="lab-demo-screen-title">로그인 전 화면: 예전 방식 vs 정의 표</h3>
      <p class="lab-demo-note">예전에는 서버 값을 문자열로 이어 붙여 강조와 글자 수 줄임이 빠졌다.</p>
      <p v-if="!guestLegacy.length" class="lab-muted">프로모션 조건이 꺼져 있어 배너가 없다.</p>
      <template v-else>
        <p><b>예전:</b> {{ guestLegacy[0].text }}</p>
        <banner-card :banner="guestNew" />
      </template>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { EdsButton, EdsCheckbox, EdsSelect } from '@ella-ds/vue';
import BannerCard from './BannerCard.vue';
import {
  BANNER_DEFS, CERT_STATUS, buildCurrent, buildGuestLegacy, buildOriginal, layoutOf,
} from './banner-engine';

const CERT_OPTIONS = Object.entries(CERT_STATUS).map(([value, label]) => ({ value, label }));
const CASE_DEFS = BANNER_DEFS.filter(d => d.key !== 'cert');

const certStatus = ref('NOT_TARGET');
const conds = reactive(Object.fromEntries(CASE_DEFS.map(d => [d.key, d.key === 'promotion' || d.key === 'coupon'])));
const longText = ref(false);
const seed = ref(Math.random());

const ctx = computed(() => ({
  companyName: longText.value ? '아주아주긴이름의주식회사연습장지점' : '연습상사',
  cert: {
    status: certStatus.value,
    reason: longText.value ? '제출한 서류의 사업장 주소와 등록된 주소가 달라 확인할 수 없습니다. 다시 등록해 주세요.' : '서류가 흐립니다.',
  },
  conds: { ...conds },
  promo: { name: '신규 기업 첫 공고 할인 이벤트 진행 중', desc: '첫 공고 등록 시 이용권을 할인된 가격으로 드립니다' },
}));

// 서버가 켜진 종류를 표 순서와 다르게 줄 수 있다 (여기서는 켜진 것을 거꾸로)
const serverCases = computed(() => CASE_DEFS.filter(d => conds[d.key]).map(d => d.key).reverse());

const views = computed(() => {
  const original = buildOriginal(ctx.value, serverCases.value);
  const current = buildCurrent(ctx.value, () => seed.value);
  return [
    { id: 'original', title: '원본: 서버가 준 종류 목록', note: `서버 목록 [${serverCases.value.join(', ') || '없음'}] + 인증 상태 맨 앞`, list: original, layout: layoutOf(original) },
    { id: 'current', title: '현재: 화면이 조건으로 하나 고름', note: '인증 상태가 대상이면 그것, 아니면 대상 중 무작위 하나', list: current, layout: layoutOf(current) },
  ];
});

const guestLegacy = computed(() => buildGuestLegacy(ctx.value));
const guestNew = computed(() => BANNER_DEFS.find(d => d.key === 'promotion')!.build(ctx.value));

const reroll = () => { seed.value = Math.random(); };
</script>
