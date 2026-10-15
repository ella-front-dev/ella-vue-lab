<template>
  <div class="biz-home-card biz-product">
    <h2 class="biz-home-card-title">보유 상품 및 쿠폰</h2>
    <ul class="biz-product-items">
      <li v-for="item in items" :key="item.key">
        <v-icon :icon="item.icon" size="18" />
        <span>{{ item.label }}</span>
        <strong>{{ products?.[item.key] ?? 0 }}개</strong>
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
