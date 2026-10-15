<template>
  <div class="biz-home-card biz-talent">
    <div class="biz-home-card-head">
      <p class="title-18">이런 인재는 어떠세요?</p>
      <v-btn class="btn-link _size12 _gray-600 no-line _arrow" variant="text" @click="showPreparing">더 보기</v-btn>
    </div>

    <ul v-if="talents.length" class="biz-talent-list">
      <li v-for="talent in talents" :key="talent.talentId">
        <button type="button" class="biz-talent-item" @click="showPreparing">
          <v-chip class="flag _primary biz-talent-flag" size="small">추천</v-chip>
          <span class="txt-13">{{ talent.maskedName }} ({{ talent.gender }}, {{ talent.age }}세)</span>
          <strong class="talent-tit title-14">{{ talent.title }}</strong>
          <span class="talent-row txt-12 text-gray-600">
            <v-icon icon="mdi-map-marker-outline" size="14" />
            {{ talent.regions.join(', ') }}
          </span>
          <span class="talent-row txt-12 text-gray-600">
            <v-icon icon="mdi-briefcase-outline" size="14" />
            <em class="text-primary-900 text-bold">{{ talent.career }}</em>
            {{ talent.jobs.join(', ') }}
          </span>
        </button>
      </li>
    </ul>
    <p v-else class="list-empty txt-14">추천할 인재가 아직 없어요.</p>
  </div>
</template>

<script setup>
import { showPreparing } from '@/composable/utils/alertUtil.js';

defineProps({
  // [{ talentId, maskedName, gender, age, title, regions, career, jobs }]
  talents: { type: Array, default: () => [] },
});
</script>
