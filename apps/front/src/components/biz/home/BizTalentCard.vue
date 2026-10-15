<template>
  <div class="biz-home-card biz-talent">
    <div class="biz-home-card-head">
      <h2 class="biz-home-card-title">이런 인재는 어떠세요?</h2>
      <button type="button" class="biz-home-more" @click="showPreparing">더 보기</button>
    </div>

    <ul v-if="talents.length" class="biz-talent-list">
      <li v-for="talent in talents" :key="talent.talentId">
        <button type="button" class="biz-talent-item" @click="showPreparing">
          <span class="biz-home-chip is-small">추천</span>
          <span class="who">{{ talent.maskedName }} ({{ talent.gender }}, {{ talent.age }}세)</span>
          <strong class="talent-tit">{{ talent.title }}</strong>
          <span class="row">
            <v-icon icon="mdi-map-marker-outline" size="16" />
            {{ talent.regions.join(', ') }}
          </span>
          <span class="row">
            <v-icon icon="mdi-briefcase-outline" size="16" />
            <em>{{ talent.career }}</em>
            {{ talent.jobs.join(', ') }}
          </span>
        </button>
      </li>
    </ul>
    <p v-else class="list-empty">추천할 인재가 아직 없어요.</p>
  </div>
</template>

<script setup>
import { showPreparing } from '@/composable/utils/alertUtil.js';

defineProps({
  // [{ talentId, maskedName, gender, age, title, regions, career, jobs }]
  talents: { type: Array, default: () => [] },
});
</script>
