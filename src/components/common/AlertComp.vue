<template>
  <eds-dialog :open="alertStore.isShow" :title="alertStore.title || DEFAULT_TITLE" size="sm" persistent>
    <div class="alert-lines">
      <p v-for="(line, i) in alertStore.contents" :key="i">{{ line }}</p>
    </div>
    <template #footer>
      <eds-button v-if="alertStore.type === 'confirm'" variant="secondary" @click="alertStore.close(false)">
        {{ alertStore.cancelText }}
      </eds-button>
      <eds-button @click="alertStore.close(true)">{{ alertStore.confirmText }}</eds-button>
    </template>
  </eds-dialog>
</template>

<script setup lang="ts">
import { EdsButton, EdsDialog } from '@ella-ds/vue';
import useAlertStore from '@/stores/useAlertStore';

// 앱 전체에 하나만 둔다. 여는 방법은 alertUtil.showAlert()
// EdsDialog는 제목이 필수(스크린리더가 창 이름으로 읽음)라 제목이 없으면 기본값을 쓴다
const DEFAULT_TITLE = '알림';
const alertStore = useAlertStore();
</script>
