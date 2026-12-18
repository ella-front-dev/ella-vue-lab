<template>
  <div class="biz-guide">
    <div class="biz-guide-tips">
      <div class="cont-block-inner">
        <p class="biz-home-section-title title-16">빠른 채용을 위한 TIP</p>
        <ul>
          <li v-for="tip in TIPS" :key="tip.strong">
            <p class="txt-16 text-gray-600">
              {{ tip.text }}<br />
              <strong class="text-gray-900">{{ tip.strong }}</strong>
            </p>
          </li>
        </ul>
      </div>
    </div>

    <div class="cont-block-inner">
      <p class="biz-home-section-title title-16">부가 서비스</p>
      <ul class="biz-guide-services">
        <li v-for="service in SERVICES" :key="service.name">
          <button type="button" class="txt-13" @click="openPopup(service.popup)">
            <span class="service-icon"><app-icon :path="service.icon" :size="20" /></span>
            {{ service.name }}
          </button>
        </li>
      </ul>
    </div>

    <eds-dialog :open="popupOpen" :title="popup?.title ?? ''" @close="popupOpen = false">
      <p v-for="(line, i) in popup?.lines" :key="i" class="txt-14">{{ line }}</p>
      <template #footer>
        <eds-button full-width @click="popupOpen = false">확인</eds-button>
      </template>
    </eds-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { mdiFormatListChecks, mdiReceiptTextOutline } from '@mdi/js';
import { EdsButton, EdsDialog } from '@ella-ds/vue';
import AppIcon from '@/components/common/AppIcon.vue';

// 고정 안내 문구
const TIPS = [
  { text: '공고를 목록 위쪽에', strong: '오래 노출하고 싶다면' },
  { text: '지원을 기다리지 말고', strong: '인재에게 직접 연락해 보세요' },
  { text: '공고 제목과 조건을', strong: '구체적으로 쓰면 지원이 늘어요' },
];

// 누르면 안내 대화상자를 연다
const SERVICES = [
  {
    name: '등록 기준 안내',
    icon: mdiFormatListChecks,
    popup: {
      title: '공고 등록 기준 안내',
      lines: ['허위 내용이나 조건이 맞지 않는 공고는 등록이 제한될 수 있어요.', '제한된 공고는 내용을 고친 뒤 다시 등록할 수 있어요.'],
    },
  },
  {
    name: '증빙 서류 발급',
    icon: mdiReceiptTextOutline,
    popup: {
      title: '증빙 서류 발급 안내',
      lines: ['결제 내역이 있는 경우 세금계산서를 발급받을 수 있어요.', '발급 요청은 결제일로부터 일정 기간 안에 해 주세요.'],
    },
  },
];

const popupOpen = ref(false);
const popup = ref(null);
const openPopup = value => {
  popup.value = value;
  popupOpen.value = true;
};
</script>
