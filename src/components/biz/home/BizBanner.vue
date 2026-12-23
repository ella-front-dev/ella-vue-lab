<template>
  <div class="biz-home-promo">
    <p class="txt-12">{{ banner.tag }}</p>
    <p class="title-18">{{ banner.title }}</p>
    <div class="promo-foot">
      <ds-tooltip v-if="banner.descFull" :text="banner.descFull"><span class="txt-12">{{ banner.desc }}</span></ds-tooltip>
      <span v-else class="txt-12">{{ banner.desc }}</span>
      <eds-button
        v-if="banner.button && hasTarget(banner.button.target)"
        class="btn _white _size32"
        :disabled="banner.button.disabled"
        @click="goTarget(router, banner.button.target, banner.button.newWindow)"
      >
        {{ banner.button.label }}
      </eds-button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { EdsButton } from '@ella-ds/vue';
import { DsTooltip } from '@ds';
import { goTarget, hasTarget } from '@/composable/utils/biz-home/targets.js';

defineProps({
  // selectBanner 결과: { tag, title, desc?, button? }
  banner: { type: Object, required: true },
});

const router = useRouter();
</script>
