<template>
  <div class="lab-demo-box">
    <fieldset class="lab-demo-controls">
      <legend>로그인 상황 정하기</legend>
      <eds-select v-model="memberType" label="회원 유형" :options="MEMBER_OPTIONS" size="sm" />
      <eds-select v-model="from" label="로그인한 화면" :options="FROM_OPTIONS" size="sm" />
      <eds-select v-model="redirect" label="돌아갈 주소 (redirect)" :options="REDIRECT_OPTIONS" size="sm" />
    </fieldset>

    <div class="lab-demo-table-wrap">
      <table class="lab-demo-table">
        <caption class="lab-muted">로그인 버튼을 누른 뒤 도착하는 곳</caption>
        <thead>
          <tr>
            <th scope="col">방식</th>
            <th scope="col">도착</th>
            <th scope="col">판정</th>
            <th scope="col">과정</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.way">
            <th scope="row">{{ row.label }}</th>
            <td>
              <code>{{ row.result.path }}</code>
            </td>
            <td>
              <eds-badge :variant="row.verdict.bad ? 'danger' : 'success'">{{ row.verdict.text }}</eds-badge>
            </td>
            <td>
              <ol class="lab-demo-areas">
                <li v-for="step in row.result.steps" :key="step">{{ step }}</li>
              </ol>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { EdsBadge, EdsSelect } from '@ella-ds/vue';
import { PAGES, judge, resolveAfterLogin, type DemoMemberType, type RedirectWay } from './login-redirect';

const NONE = '__none';
const MEMBER_OPTIONS = [
  { value: 'company', label: '기업 회원' },
  { value: 'personal', label: '개인 회원' },
];
const FROM_OPTIONS = [
  { value: PAGES.LOGIN, label: `일반 로그인 화면 (${PAGES.LOGIN})` },
  { value: PAGES.GUEST, label: `기업 소개 화면의 로그인 폼 (${PAGES.GUEST})` },
];
const REDIRECT_OPTIONS = [
  { value: NONE, label: '없음' },
  { value: PAGES.GUEST, label: `로그인 전 기업 소개 화면 (${PAGES.GUEST})` },
  { value: PAGES.LOGIN, label: `로그인 화면 (${PAGES.LOGIN})` },
  { value: '/jobs/regist?jobId=3', label: '공고 수정 화면 (/jobs/regist?jobId=3)' },
  { value: PAGES.COMPANY_HOME, label: `기업 홈 (${PAGES.COMPANY_HOME})` },
  { value: '//other.example', label: '다른 사이트 (//other.example)' },
  { value: 'https://other.example/login', label: '다른 사이트 (https://other.example/login)' },
];
const WAYS: { way: RedirectWay; label: string }[] = [
  { way: 'originalFirst', label: '원본 첫 구현' },
  { way: 'originalFixed', label: '원본 수정 후' },
  { way: 'current', label: '현재 구현' },
];

const memberType = ref<DemoMemberType>('company');
const from = ref(PAGES.GUEST);
const redirect = ref(PAGES.GUEST);

const rows = computed(() =>
  WAYS.map(({ way, label }) => {
    const input = { memberType: memberType.value, from: from.value, redirect: redirect.value === NONE ? undefined : redirect.value };
    const result = resolveAfterLogin(way, input);
    return { way, label, result, verdict: judge(result, { way, memberType: memberType.value }) };
  }),
);
</script>
