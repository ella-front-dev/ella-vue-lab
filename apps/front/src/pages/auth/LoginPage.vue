<template>
  <section class="ly-contents login-page">
    <div class="cont-block-inner">
      <h1>로그인</h1>
      <v-form @submit.prevent="onLogin">
        <v-text-field v-model.trim="form.userId" label="아이디" autocomplete="username" />
        <v-text-field v-model="form.password" label="비밀번호" type="password" autocomplete="current-password" />
        <v-btn type="submit" color="primary" block :loading="submitting">로그인</v-btn>
      </v-form>
    </div>
  </section>
</template>

<script setup>
import { useLoginForm } from '@/composable/utils/useLoginForm.js';

const { form, submitting, onLogin } = useLoginForm();
</script>
