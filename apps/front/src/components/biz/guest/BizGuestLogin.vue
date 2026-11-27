<template>
  <div class="biz-guest-login">
    <h2 class="title-18">기업 회원 로그인</h2>
    <form class="biz-guest-login-form" @submit.prevent="onLogin">
      <eds-input :model-value="form.userId" label="아이디" autocomplete="username" @update:model-value="form.userId = $event?.trim?.() ?? ''" />
      <eds-input v-model="form.password" label="비밀번호" type="password" autocomplete="current-password" />
      <eds-button type="submit" variant="primary" size="lg" full-width :loading="submitting">로그인</eds-button>
    </form>

    <div class="biz-guest-login-links txt-12 text-gray-600">
      <ds-link tone="muted" @click="showPreparing">아이디 찾기</ds-link>
      <ds-link tone="muted" @click="showPreparing">비밀번호 찾기</ds-link>
      <ds-link tone="muted" @click="showPreparing">회원가입</ds-link>
    </div>

    <p class="biz-guest-login-or txt-12 text-gray-500">간편 로그인</p>
    <ul class="biz-guest-social">
      <li v-for="social in SOCIAL_LOGINS" :key="social.key">
        <eds-button variant="secondary" full-width :disabled="submitting" @click="onSocial(social.key)">{{ social.label }}</eds-button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { DsLink } from '@ds';
import { EdsButton, EdsInput } from '@ella-ds/vue';
import { showPreparing } from '@/composable/utils/alertUtil.js';
import { SOCIAL_LOGINS } from '@/composable/utils/biz-guest.js';
import { useLoginForm } from '@/composable/utils/useLoginForm.js';

const { form, submitting, onLogin, onSocial } = useLoginForm();
</script>
