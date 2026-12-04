<template>
  <section class="ly-contents login-page">
    <div class="cont-block-inner">
      <h1>{{ appTitle }}</h1>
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

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { EdsButton, EdsForm, EdsInput } from '@ella-ds/vue';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import { actionLogin } from '@/composable/actions/useAuth.js';
import { showAlert, showFail } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const appTitle = import.meta.env.VITE_APP_TITLE;
// 개발 모드(MSW)에서만 테스트 계정을 미리 채운다. 운영 빌드에서는 조건이 false라 값이 번들에서 빠진다
const prefill = import.meta.env.MODE === 'dev' && import.meta.env.VITE_USE_MSW !== 'N';
const form = reactive(prefill ? { userId: 'admin01', password: 'test1234' } : { userId: '', password: '' });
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
    router.replace(safeRedirect(route.query.redirect));
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    submitting.value = false;
  }
};
</script>
