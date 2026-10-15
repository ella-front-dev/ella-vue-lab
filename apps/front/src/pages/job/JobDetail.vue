<template>
  <section class="job-detail">
    <template v-if="job">
      <p class="category">{{ job.categoryName }}</p>
      <h1>{{ job.title }}</h1>
      <p class="meta">등록 {{ job.createdAt }} · 마감 {{ job.closeDate }} · 조회 {{ job.viewCount }}</p>
      <div class="description">{{ job.description }}</div>
    </template>
    <p v-else-if="loaded" class="empty">공고를 불러오지 못했어요.</p>

    <v-btn variant="tonal" :to="Path.job.list">목록으로</v-btn>
  </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useCommonStore from '@/stores/useCommonStore.js';
import { actionJobDetail } from '@/composable/actions/useJob.js';
import { showFail } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const commonStore = useCommonStore();
const job = ref(null);
const loaded = ref(false);

onMounted(async () => {
  const { jobId } = route.query;
  if (!jobId) {
    loaded.value = true;
    return;
  }
  commonStore.setLoading(true);
  try {
    const result = await actionJobDetail(jobId);
    if (result?.code === '0000') job.value = result.data;
    else showFail(result);
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    loaded.value = true;
    commonStore.setLoading(false);
  }
});
</script>
