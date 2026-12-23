<template>
  <div class="biz-home-card biz-product">
    <p class="biz-home-card-title title-18">보유 상품 및 쿠폰</p>
    <ul class="biz-product-items">
      <li v-for="item in products" :key="item.key" class="txt-13">
        <component :is="hasTarget(item.target) ? RouterLink : 'div'" class="biz-target" v-bind="targetAttrs(item.target)">
          <app-icon :path="ICONS[item.key]" :size="16" class="text-primary-900" />
          <span>{{ item.label }}</span>
          <strong class="text-primary-900">{{ item.value }}<span class="text-gray-900">개</span></strong>
        </component>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { PropType } from 'vue';
import { RouterLink } from 'vue-router';
import { mdiFileAccountOutline, mdiTicketConfirmationOutline, mdiTicketPercentOutline } from '@mdi/js';
import AppIcon from '@/components/common/AppIcon.vue';
import { hasTarget, targetAttrs } from '@/features/biz-home/shared/targets';
import type { SummaryItem } from '@/features/biz-home/job-summary/summary';

defineProps({
  // buildSummary().products
  products: { type: Array as PropType<SummaryItem[]>, default: () => [] },
});

const ICONS: Record<string, string> = {
  jobPass: mdiTicketConfirmationOutline,
  resumePass: mdiFileAccountOutline,
  coupon: mdiTicketPercentOutline,
};
</script>
