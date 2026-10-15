<template>
  <section class="ly-contents job-regist-page">
    <div class="cont-block-inner">
      <h1>{{ jobId ? '채용 공고 수정' : '채용 공고 등록' }}</h1>

      <v-form ref="formRef" @submit.prevent="onSubmit">
        <v-text-field v-model.trim="form.title" label="제목" :rules="[required]" maxlength="100" counter />
        <v-select
          v-model="form.categoryCode"
          :items="categories"
          item-title="categoryName"
          item-value="categoryCode"
          label="분야"
          :rules="[required]"
        />
        <v-text-field v-model="form.closeDate" label="마감일" type="date" :min="today" :rules="[required]" />
        <v-textarea v-model="form.description" label="내용" rows="8" maxlength="2000" counter />

        <div class="actions">
          <v-btn variant="tonal" @click="router.back()">취소</v-btn>
          <v-btn type="submit" color="primary" :loading="submitting">{{ jobId ? '수정' : '등록' }}</v-btn>
        </div>
      </v-form>
    </div>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import useCommonStore from '@/stores/useCommonStore.js';
import {
  actionCategoryList,
  actionInsertJob,
  actionJobDetail,
  actionUpdateJob,
} from '@/composable/actions/useJob.js';
import { showAlert, showFail } from '@/composable/utils/alertUtil.js';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const commonStore = useCommonStore();
const jobId = route.query.jobId ?? '';
const formRef = ref(null);
const form = reactive({ title: '', categoryCode: null, closeDate: '', description: '' });
const categories = ref([]);
const submitting = ref(false);

const pad = n => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const required = v => !!v || '필수 항목이에요.';

const loadJob = async () => {
  const result = await actionJobDetail(jobId, { edit: 'Y' });
  if (result?.code !== '0000') {
    await showFail(result);
    router.replace(Path.job.list);
    return;
  }
  if (result.data.ownerId !== authStore.user?.userId) {
    await showAlert({ contents: ['내가 등록한 공고만 수정할 수 있어요.'] });
    router.replace({ path: Path.job.detail, query: { jobId } });
    return;
  }
  const { title, categoryCode, closeDate, description } = result.data;
  Object.assign(form, { title, categoryCode, closeDate, description });
};

const onSubmit = async () => {
  const { valid } = await formRef.value.validate();
  if (!valid) return;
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
    showFail(e.response?.data);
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
    if (result?.code === '0000') categories.value = result.data.list;
    if (jobId) await loadJob();
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    commonStore.setLoading(false);
  }
});
</script>
