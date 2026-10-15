<template>
  <v-app>
    <div v-if="maintenance" class="maintenance">
      <h1>서비스 점검 중</h1>
      <p>{{ maintenance }}</p>
    </div>

    <template v-else>
      <v-app-bar flat border density="comfortable">
        <router-link :to="Path.main" class="app-title">{{ appTitle }}</router-link>
        <v-spacer />
        <v-btn variant="text" :to="Path.job.list">채용 공고</v-btn>
        <template v-if="authStore.isLogin">
          <span class="user-name">{{ authStore.user?.userName }}</span>
          <v-btn variant="text" @click="onLogout">로그아웃</v-btn>
        </template>
        <v-btn v-else variant="text" :to="Path.auth.login">로그인</v-btn>
      </v-app-bar>

      <v-main>
        <v-container class="page">
          <router-view />
        </v-container>
      </v-main>
    </template>

    <v-dialog :model-value="alertStore.isShow" max-width="400" persistent>
      <v-card>
        <v-card-title v-if="alertStore.title">{{ alertStore.title }}</v-card-title>
        <v-card-text>
          <p v-for="(line, i) in alertStore.contents" :key="i">{{ line }}</p>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn v-if="alertStore.type === 'confirm'" @click="alertStore.close(false)">
            {{ alertStore.cancelText }}
          </v-btn>
          <v-btn color="primary" @click="alertStore.close(true)">{{ alertStore.confirmText }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-overlay :model-value="commonStore.isLoading" persistent class="align-center justify-center">
      <v-progress-circular indeterminate color="primary" />
    </v-overlay>
  </v-app>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAlertStore from '@/stores/useAlertStore.js';
import useAuthStore from '@/stores/useAuthStore.js';
import useCommonStore from '@/stores/useCommonStore.js';
import { actionLogout, actionSystemStatus } from '@/composable/actions/useAuth.js';

const appTitle = import.meta.env.VITE_APP_TITLE;
const router = useRouter();
const alertStore = useAlertStore();
const authStore = useAuthStore();
const commonStore = useCommonStore();
const maintenance = ref('');

const onLogout = async () => {
  try {
    await actionLogout({ refreshToken: authStore.refreshToken });
  } catch (e) {
    // 서버 실패와 상관없이 화면에서는 로그아웃한다
  }
  authStore.setLogout();
  router.push(Path.main);
};

onMounted(async () => {
  try {
    const result = await actionSystemStatus();
    if (result?.data?.maintenance) maintenance.value = result.data.message;
  } catch (e) {
    console.error('[app] 점검 상태 확인 실패', e);
  }
});
</script>
