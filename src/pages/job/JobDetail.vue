<template>
  <section class="ly-contents job-detail-page">
    <div class="cont-block-inner">
      <article v-if="job" class="job-card">
        <p class="job-category">{{ job.categoryName }}</p>
        <h1 class="job-page-title">{{ job.title }}</h1>
        <p class="meta">등록 {{ job.createdAt }} · 마감 {{ job.closeDate }} · 조회 {{ job.viewCount }}</p>
        <div class="description">{{ job.description }}</div>
      </article>
      <p v-else-if="loaded" class="list-empty job-card">공고를 불러오지 못했어요.</p>

      <div class="actions">
        <router-link :to="Path.job.list" :class="buttonClassName({ variant: 'secondary' })">목록으로</router-link>
        <template v-if="isOwner">
          <router-link :to="{ path: Path.job.regist, query: { jobId: job!.jobId } }" :class="buttonClassName()">수정</router-link>
          <eds-button variant="danger" @click="onDelete">삭제</eds-button>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { EdsButton, buttonClassName } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import useCommonStore from '@/stores/useCommonStore';
import { actionDeleteJob, actionJobDetail } from '@/composable/actions/useJob';
import { showAlert, showFail } from '@/composable/utils/alertUtil';
import type { ApiError, Job } from '@/types';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const commonStore = useCommonStore();
const job = ref<Job | null>(null);
const loaded = ref(false);
// 수정·삭제는 작성자 본인만
const isOwner = computed(() => !!job.value && job.value.ownerId === authStore.user?.userId);

const onDelete = async () => {
  if (!(await showAlert({ type: 'confirm', contents: ['이 공고를 삭제할까요?'], confirmText: '삭제' }))) return;
  commonStore.setLoading(true);
  try {
    const result = await actionDeleteJob(job.value!.jobId);
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    await showAlert({ contents: ['삭제했어요.'] });
    router.replace(Path.job.list);
  } catch (e) {
    showFail((e as ApiError).response?.data);
  } finally {
    commonStore.setLoading(false);
  }
};

onMounted(async () => {
  const { jobId } = route.query;
  if (!jobId) {
    loaded.value = true;
    return;
  }
  commonStore.setLoading(true);
  try {
    const result = await actionJobDetail(jobId as string);
    if (result?.code === '0000') job.value = result.data as Job;
    else showFail(result);
  } catch (e) {
    showFail((e as ApiError).response?.data);
  } finally {
    loaded.value = true;
    commonStore.setLoading(false);
  }
});
</script>
