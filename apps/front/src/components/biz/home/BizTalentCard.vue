<template>
  <div class="biz-home-card biz-talent">
    <div class="biz-home-card-head">
      <p class="title-18">이런 인재는 어떠세요?</p>
      <v-btn class="btn-link _size12 _gray-600 no-line _arrow" variant="text" @click="goTarget(router, TARGET.TALENT_MANAGE)">더 보기</v-btn>
    </div>

    <ul v-if="talents.length" class="biz-talent-list">
      <li v-for="talent in talents" :key="talent.id">
        <button type="button" class="biz-talent-item" @click="goTarget(router, TARGET.RESUME_DETAIL)">
          <ds-chip class="biz-talent-flag">추천</ds-chip>
          <span class="txt-13">{{ talent.name }} {{ talent.sexAge }}</span>
          <strong class="talent-tit title-14">{{ talent.title }}</strong>
          <span class="talent-row txt-12 text-gray-600">
            <v-icon icon="mdi-map-marker-outline" size="14" />
            {{ talent.area }}
          </span>
          <span class="talent-row txt-12 text-gray-600">
            <v-icon icon="mdi-briefcase-outline" size="14" />
            <em class="text-primary-900 text-bold">{{ talent.career }}</em>
            {{ talent.jobs }}
          </span>
        </button>
      </li>
    </ul>
    <p v-else class="list-empty txt-14">추천할 인재가 아직 없어요.</p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { DsChip } from '@ds';
import { goTarget, TARGET } from '@/composable/utils/biz-home/targets.js';

defineProps({
  // pickTalents 결과: [{ id, name, sexAge, title, area, career, jobs }]
  talents: { type: Array, default: () => [] },
});

const router = useRouter();
</script>
