<template>
  <div class="biz-home-card biz-company">
    <div class="biz-company-head">
      <span class="biz-company-logo" aria-hidden="true">{{ initial }}</span>
      <div>
        <p class="name">{{ company?.companyName }}</p>
        <p class="manager">{{ company?.managerName }}</p>
      </div>
    </div>

    <div class="biz-company-consultant">
      <template v-if="company?.consultant">
        <span class="biz-home-chip">담당 컨설턴트</span>
        <p>{{ company.consultant.name }}</p>
        <p>{{ company.consultant.phone }}</p>
      </template>
      <p v-else class="consultant-empty">배정된 담당 컨설턴트가 없어요.</p>
    </div>

    <p v-if="company?.certifiedUntil" class="biz-company-cert">
      <v-icon icon="mdi-check-decagram" size="18" color="primary" />
      기업 정보 인증 (~{{ company.certifiedUntil }})
    </p>
    <button v-else type="button" class="biz-company-cert is-required" @click="showPreparing">
      기업 정보 인증이 필요해요
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { showPreparing } from '@/composable/utils/alertUtil.js';

const props = defineProps({
  // { companyName, managerName, certifiedUntil, consultant: { name, phone } | null }
  company: { type: Object, default: null },
});

// 로고가 없으므로 회사 이름 첫 글자로 대신한다
const initial = computed(() => props.company?.companyName?.charAt(0) ?? '');
</script>
