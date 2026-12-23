<template>
  <div class="biz-home-card biz-talent">
    <div class="biz-home-card-head">
      <p class="title-18">이런 인재는 어떠세요?</p>
    </div>

    <ul v-if="talents.length" class="biz-talent-list">
      <li v-for="talent in talents" :key="talent.id">
        <div class="biz-talent-item">
          <eds-badge class="biz-talent-flag biz-badge-accent">추천</eds-badge>
          <span class="txt-13">{{ talent.name }} {{ talent.sexAge }}</span>
          <strong class="talent-tit title-14">{{ talent.title }}</strong>
          <span class="talent-row txt-12 text-gray-600">
            <app-icon :path="mdiMapMarkerOutline" :size="14" />
            {{ talent.area }}
          </span>
          <span class="talent-row txt-12 text-gray-600">
            <app-icon :path="mdiBriefcaseOutline" :size="14" />
            <em class="text-primary-900 text-bold">{{ talent.career }}</em>
            {{ talent.jobs }}
          </span>
        </div>
      </li>
    </ul>
    <p v-else class="list-empty txt-14">추천할 인재가 아직 없어요.</p>
  </div>
</template>

<script setup lang="ts">
import { mdiBriefcaseOutline, mdiMapMarkerOutline } from '@mdi/js';
import { EdsBadge } from '@ella-ds/vue';
import type { PropType } from 'vue';
import AppIcon from '@/components/common/AppIcon.vue';
import type { TalentModel } from './talent';

defineProps({
  // pickTalents 결과
  talents: { type: Array as PropType<TalentModel[]>, default: () => [] },
});
</script>
