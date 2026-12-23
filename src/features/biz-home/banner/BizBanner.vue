<template>
  <ds-carousel class="biz-home-promo" :items="banners" label="혜택·안내 배너" :interval="5000">
    <template #default="{ item }">
      <div class="biz-home-promo-slide">
        <p class="txt-12 text-bold biz-home-promo-tag">{{ item.tag }}</p>
        <p class="title-16">{{ item.title }}</p>
        <ds-tooltip v-if="item.descFull" :text="item.descFull"><span class="txt-13 text-gray-600">{{ item.desc }}</span></ds-tooltip>
        <span v-else-if="item.desc" class="txt-13 text-gray-600">{{ item.desc }}</span>
        <eds-button
          v-if="item.button && hasTarget(item.button.target)"
          class="biz-home-promo-btn"
          variant="secondary"
          size="sm"
          :disabled="item.button.disabled"
          @click="goTarget(router, item.button.target, item.button.newWindow)"
        >
          {{ item.button.label }}
        </eds-button>
      </div>
    </template>
  </ds-carousel>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import { DsCarousel, DsTooltip } from '@ds';
import { goTarget, hasTarget } from '@/features/biz-home/shared/targets.js';

defineProps({
  // listBanners 결과: [{ key, tag, title, desc?, button? }]
  banners: { type: Array, required: true },
});

const router = useRouter();
</script>
