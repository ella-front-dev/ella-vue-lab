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
      <template v-if="consultant">
        <eds-badge variant="info">담당 컨설턴트</eds-badge>
        <p class="txt-14">{{ consultant.name }}</p>
        <p v-if="consultant.phone" class="txt-14">{{ consultant.phone }}</p>
      </template>
      <p v-else class="txt-14 text-gray-500">{{ HOME_MSG.noConsultant }}</p>
    </div>

    <eds-button class="btn _secondary _size36" full-width @click="showPreparing">{{ HOME_MSG.certify }}</eds-button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { EdsBadge, EdsButton } from '@ella-ds/vue';
import { showPreparing } from '@/composable/utils/alertUtil.js';
import { HOME_MSG } from '@/composable/utils/biz-home/messages.js';

const props = defineProps({
  // { companyName, managerName }
  company: { type: Object, default: null },
  // resolveConsultant 결과: { name, phone? }
  consultant: { type: Object, default: null },
});

// 로고가 없으므로 회사 이름 첫 글자로 대신한다
const initial = computed(() => props.company?.companyName?.charAt(0) ?? '');
</script>
