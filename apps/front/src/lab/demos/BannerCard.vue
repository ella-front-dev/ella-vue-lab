<template>
  <article class="lab-banner" :class="`is-${banner.key}`">
    <p class="lab-banner-tag">
      <eds-badge :variant="banner.key === 'cert' ? 'info' : 'neutral'">{{ banner.tag }}</eds-badge>
      <span v-if="banner.status" class="lab-demo-note">상태: {{ CERT_STATUS[banner.status] }}</span>
    </p>
    <p v-if="banner.eyebrow" class="lab-banner-eyebrow">
      <template v-for="(part, i) in toParts(banner.eyebrow)" :key="i">
        <em v-if="typeof part !== 'string'">{{ part.em }}</em>
        <template v-else>{{ part }}</template>
      </template>
    </p>
    <p class="lab-banner-title">
      <template v-for="(part, i) in toParts(banner.title)" :key="i">
        <em v-if="typeof part !== 'string'">{{ part.em }}</em>
        <template v-else>{{ part }}</template>
      </template>
    </p>
    <p v-if="banner.desc" class="lab-banner-desc">
      {{ banner.desc }}
      <!-- 잘렸을 때만 전체 사유를 펼쳐 볼 수 있다 (실제 화면은 말풍선) -->
      <button
        v-if="banner.descFull"
        type="button"
        class="lab-banner-more"
        :aria-expanded="String(open)"
        :aria-controls="open ? fullId : undefined"
        @click="open = !open"
      >
        전체 사유
      </button>
    </p>
    <p v-if="banner.descFull && open" :id="fullId" class="lab-banner-full" role="note">{{ banner.descFull }}</p>
    <eds-button v-if="banner.button" size="sm" :disabled="banner.button.disabled">{{ banner.button.label }}</eds-button>
    <p v-if="banner.button?.disabled" class="lab-demo-note">확인 대기 중이라 버튼을 누를 수 없다</p>
  </article>
</template>

<script setup>
import { ref, useId } from 'vue';
import { EdsBadge, EdsButton } from '@ella-ds/vue';
import { CERT_STATUS, toParts } from './banner-engine.js';

defineProps({ banner: { type: Object, required: true } });


const fullId = useId();
const open = ref(false);
</script>
