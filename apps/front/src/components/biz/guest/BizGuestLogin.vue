<template>
  <div class="biz-guest-login">
    <h2 class="title-18">기업 회원 로그인</h2>
    <form class="biz-guest-login-form" @submit.prevent="onLogin">
      <ds-text-field v-model.trim="form.userId" label="아이디" autocomplete="username" />
      <ds-text-field v-model="form.password" label="비밀번호" type="password" autocomplete="current-password" />
      <ds-button type="submit" variant="primary" size="lg" block :loading="submitting">로그인</ds-button>
    </form>

    <div class="biz-guest-login-links txt-12 text-gray-600">
      <ds-link tone="muted" @click="showPreparing">아이디 찾기</ds-link>
      <ds-link tone="muted" @click="showPreparing">비밀번호 찾기</ds-link>
      <ds-link tone="muted" @click="showPreparing">회원가입</ds-link>
    </div>

    <p class="biz-guest-login-or txt-12 text-gray-500">간편 로그인</p>
    <ul class="biz-guest-social">
      <li v-for="social in SOCIAL_LOGINS" :key="social.key">
        <ds-button variant="outline" block :disabled="submitting" @click="onSocial(social.key)">{{ social.label }}</ds-button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { DsButton, DsLink, DsTextField } from '@ds';
import { showPreparing } from '@/composable/utils/alertUtil.js';
import { SOCIAL_LOGINS } from '@/composable/utils/biz-guest.js';
import { useLoginForm } from '@/composable/utils/useLoginForm.js';

const { form, submitting, onLogin, onSocial } = useLoginForm();
</script>
