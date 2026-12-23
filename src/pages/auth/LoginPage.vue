<template>
  <section class="ly-contents login-page">
    <div class="cont-block-inner">
      <h1 class="login-title">로그인</h1>
      <eds-form class="login-form" @submit.prevent="onLogin">
        <eds-input
          :model-value="form.userId"
          label="아이디"
          autocomplete="username"
          @update:model-value="form.userId = $event?.trim?.() ?? ''"
        />
        <eds-input v-model="form.password" label="비밀번호" type="password" autocomplete="current-password" />
        <eds-button type="submit" variant="primary" size="lg" full-width :loading="submitting">로그인</eds-button>
      </eds-form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { EdsButton, EdsForm, EdsInput } from '@ella-ds/vue';
import { useLoginForm } from '@/composable/utils/useLoginForm';

const { form, submitting, onLogin } = useLoginForm();
</script>
