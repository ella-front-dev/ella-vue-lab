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
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionLogin } from '@/composable/actions/useAuth.js';
import { showAlert, showFail } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const form = reactive({ userId: '', password: '' });
const submitting = ref(false);

// 다른 사이트로 보내지 않도록 앱 안의 경로만 허용한다
const safeRedirect = value => (typeof value === 'string' && /^\/(?!\/)/.test(value) ? value : Path.main);

const onLogin = async () => {
  if (!form.userId || !form.password) {
    showAlert({ contents: ['아이디와 비밀번호를 입력해 주세요.'] });
    return;
  }
  submitting.value = true;
  try {
    const result = await actionLogin({ ...form });
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    authStore.setLogin(result.data);
    // 돌아갈 화면이 없으면 기업 회원은 기업 홈으로
    const fallback = authStore.isCompany ? Path.biz.home : Path.main;
    router.replace(route.query.redirect ? safeRedirect(route.query.redirect) : fallback);
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    submitting.value = false;
  }
};
</script>
