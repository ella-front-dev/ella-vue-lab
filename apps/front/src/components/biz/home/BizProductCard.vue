<template>
  <div class="biz-home-card biz-product">
    <p class="biz-home-card-title title-18">보유 상품 및 쿠폰</p>
    <ul class="biz-product-items">
      <li v-for="item in items" :key="item.key" class="txt-13">
        <v-icon :icon="item.icon" size="16" class="text-primary-900" />
        <span>{{ item.label }}</span>
        <strong class="text-primary-900">{{ products?.[item.key] ?? 0 }}<span class="text-gray-900">개</span></strong>
      </li>
    </ul>
  </div>
</template>

<script setup>
defineProps({
  // { fixedTicket, resumeTicket, coupon }
  products: { type: Object, default: null },
});

const items = [
  { key: 'fixedTicket', label: '정액권', icon: 'mdi-ticket-confirmation-outline' },
  { key: 'resumeTicket', label: '이력서 열람권', icon: 'mdi-file-account-outline' },
  { key: 'coupon', label: '보유 쿠폰', icon: 'mdi-ticket-percent-outline' },
];
</script>
