<template>
  <v-dialog :model-value="alertStore.isShow" max-width="400" persistent class="alert-dialog">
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
</template>

<script setup>
import useAlertStore from '@/stores/useAlertStore.js';

// 앱 전체에 하나만 둔다. 여는 방법은 alertUtil.showAlert()
const alertStore = useAlertStore();
</script>
