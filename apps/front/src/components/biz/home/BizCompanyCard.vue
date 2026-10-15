<template>
  <div class="biz-home-card biz-company">
    <div class="biz-company-head">
      <span class="biz-company-logo title-20 text-primary-900" aria-hidden="true">{{ initial }}</span>
      <div>
        <p class="title-20">{{ company?.companyName }}</p>
        <p class="txt-14 text-gray-600">{{ company?.managerName }}</p>
      </div>
    </div>

    <div class="biz-company-consultant">
      <template v-if="company?.consultant">
        <v-chip class="flag _primary" size="small">담당 컨설턴트</v-chip>
        <p class="txt-14">{{ company.consultant.name }}</p>
        <p class="txt-14">{{ company.consultant.phone }}</p>
      </template>
      <p v-else class="txt-14 text-gray-500">배정된 담당 컨설턴트가 없어요.</p>
    </div>

    <p v-if="company?.certifiedUntil" class="biz-company-cert txt-12 text-bold">
      <v-icon icon="mdi-check-decagram" size="16" class="text-primary-900" />
      기업 정보 인증 (~{{ company.certifiedUntil }})
    </p>
    <v-btn v-else class="btn _secondary _size36" variant="flat" block @click="showPreparing">
      기업 정보 인증하기
    </v-btn>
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
