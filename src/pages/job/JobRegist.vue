<template>
  <section class="ly-contents job-regist-page">
    <div class="cont-block-inner">
      <h1 class="job-page-title">{{ jobId ? '채용 공고 수정' : '채용 공고 등록' }}</h1>

      <eds-form class="job-regist-form job-card" @submit.prevent="onSubmit">
        <eds-input
          v-model="form.title"
          label="제목"
          :rules="[required]"
          trim
          counter
          :max-length="100"
        />
        <eds-select
          v-model="form.categoryCode"
          :options="categoryOptions"
          label="분야"
          placeholder="선택하세요"
          :rules="[required]"
        />
        <eds-input v-model="form.closeDate" label="마감일" type="date" :min="today" :rules="[required]" />
        <eds-textarea
          v-model="form.description"
          label="내용"
          rows="8"
          counter
          :max-length="2000"
        />

        <div class="actions">
          <eds-button variant="secondary" @click="router.back()">취소</eds-button>
          <eds-button type="submit" variant="primary" :loading="submitting">{{ jobId ? '수정' : '등록' }}</eds-button>
        </div>
      </eds-form>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { EdsButton, EdsForm, EdsInput, EdsSelect, EdsTextarea, rules } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import useCommonStore from '@/stores/useCommonStore';
import {
  actionCategoryList,
  actionInsertJob,
  actionJobDetail,
  actionUpdateJob,
} from '@/composable/actions/useJob';
import { showAlert, showFail } from '@/composable/utils/alertUtil';
import type { ApiError, Category } from '@/types';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const commonStore = useCommonStore();
// 주소의 ?jobId= 값. 없으면 빈 문자열(새로 등록)
const jobId = (route.query.jobId ?? '') as string;
const form = reactive({ title: '', categoryCode: '', closeDate: '', description: '' });
const categories = ref<Category[]>([]);
const categoryOptions = computed(() => categories.value.map(c => ({ value: c.categoryCode, label: c.categoryName })));
const submitting = ref(false);

const pad = (n: number) => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const required = rules.required('필수 항목이에요.');

const loadJob = async () => {
  const result = await actionJobDetail(jobId, { edit: 'Y' });
  if (result?.code !== '0000') {
    await showFail(result);
    router.replace(Path.job.list);
    return;
  }
  if (result.data!.ownerId !== authStore.user?.userId) {
    await showAlert({ contents: ['내가 등록한 공고만 수정할 수 있어요.'] });
    router.replace({ path: Path.job.detail, query: { jobId } });
    return;
  }
  const { title, categoryCode, closeDate, description } = result.data!;
  Object.assign(form, { title, categoryCode, closeDate, description });
};

// EdsForm은 rules 검사를 통과해야만 submit을 보낸다
const onSubmit = async () => {
  submitting.value = true;
  try {
    const result = jobId ? await actionUpdateJob(jobId, { ...form }) : await actionInsertJob({ ...form });
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    await showAlert({ contents: [jobId ? '수정했어요.' : '등록했어요.'] });
    const savedId = result.data?.jobId ?? jobId;
    router.replace(savedId ? { path: Path.job.detail, query: { jobId: savedId } } : Path.job.list);
  } catch (e) {
    showFail((e as ApiError).response?.data);
  } finally {
    submitting.value = false;
  }
};

onMounted(async () => {
  if (!authStore.isCompany) {
    await showAlert({ contents: ['기업 회원만 공고를 등록할 수 있어요.'] });
    router.replace(Path.job.list);
    return;
  }
  commonStore.setLoading(true);
  try {
    const result = await actionCategoryList();
    if (result?.code === '0000') categories.value = result.data!.list;
    if (jobId) await loadJob();
  } catch (e) {
    showFail((e as ApiError).response?.data);
  } finally {
    commonStore.setLoading(false);
  }
});
</script>
