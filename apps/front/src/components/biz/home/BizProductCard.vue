<template>
  <div class="biz-home-card biz-product">
    <p class="biz-home-card-title title-18">보유 상품 및 쿠폰</p>
    <ul class="biz-product-items">
      <li v-for="item in products" :key="item.key" class="txt-13" tabindex="0" @click="goTarget(router, item.target)" @keydown.enter="goTarget(router, item.target)">
        <app-icon :path="ICONS[item.key]" :size="16" class="text-primary-900" />
        <span>{{ item.label }}</span>
        <strong class="text-primary-900">{{ item.value }}<span class="text-gray-900">개</span></strong>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { mdiFileAccountOutline, mdiTicketConfirmationOutline, mdiTicketPercentOutline } from '@mdi/js';
import AppIcon from '@/components/common/AppIcon.vue';
import { goTarget } from '@/composable/utils/biz-home/targets.js';

defineProps({
  // buildSummary().products: [{ key, label, value, target }]
  products: { type: Array, default: () => [] },
});

const router = useRouter();
const ICONS = {
  jobPass: mdiTicketConfirmationOutline,
  resumePass: mdiFileAccountOutline,
  coupon: mdiTicketPercentOutline,
};
</script>
