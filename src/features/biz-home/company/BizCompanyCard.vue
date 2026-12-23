<template>
  <div class="biz-home-card biz-company">
    <div class="biz-company-head">
      <span class="biz-company-logo title-20 text-primary-900" aria-hidden="true">{{ initial }}</span>
      <div>
        <p class="title-16">{{ company?.companyName }}</p>
        <p class="txt-13 text-gray-600">{{ company?.managerName }}</p>
      </div>
    </div>

    <div class="biz-company-consultant">
      <template v-if="consultant">
        <eds-badge class="biz-badge-accent">담당 컨설턴트</eds-badge>
        <p class="txt-14">{{ consultant.name }}</p>
        <p v-if="consultant.phone" class="txt-13 text-gray-600">{{ consultant.phone }} · {{ CONSULT_HOURS }}</p>
        <eds-button v-if="consultant.phone" variant="secondary" size="sm" full-width @click="open = true">상담 요청하기</eds-button>
      </template>
      <p v-else class="txt-14 text-gray-500">{{ HOME_MSG.noConsultant }}</p>
    </div>

    <eds-dialog :open="open" title="상담 요청" @close="open = false">
      <p class="txt-14">{{ consultant?.name }}에게 전화로 상담을 요청할 수 있어요.</p>
      <p class="txt-14">{{ consultant?.phone }} · {{ CONSULT_HOURS }}</p>
      <template #footer>
        <eds-button full-width @click="open = false">확인</eds-button>
      </template>
    </eds-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { EdsBadge, EdsButton, EdsDialog } from '@ella-ds/vue';
import { CONSULT_HOURS } from '@/features/biz-home/shared/config';
import { HOME_MSG } from '@/features/biz-home/shared/messages';

const props = defineProps({
  // { companyName, managerName }
  company: { type: Object, default: null },
  // resolveConsultant 결과: { name, phone? }
  consultant: { type: Object, default: null },
});

// 상담 요청 대화상자 (요청 API가 없어 연락처를 안내한다)
const open = ref(false);
// 로고가 없으므로 회사 이름 첫 글자로 대신한다
const initial = computed(() => props.company?.companyName?.charAt(0) ?? '');
</script>
