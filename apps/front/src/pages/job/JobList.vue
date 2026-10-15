<template>
  <section class="job-list">
    <h1>채용 공고</h1>

    <v-form class="search" @submit.prevent="search">
      <v-select
        v-model="query.categoryCode"
        :items="categories"
        item-title="categoryName"
        item-value="categoryCode"
        label="분야"
        clearable
        hide-details
      />
      <v-text-field v-model.trim="query.keyword" label="제목 검색" hide-details />
      <v-btn type="submit" color="primary">검색</v-btn>
    </v-form>

    <div class="list-head">
      <p class="total">전체 {{ totalCount }}건</p>
      <v-btn v-if="authStore.isCompany" color="primary" :to="Path.job.regist">공고 등록</v-btn>
    </div>

    <v-list v-if="list.length" lines="two">
      <v-list-item
        v-for="job in list"
        :key="job.jobId"
        :title="job.title"
        :subtitle="`${job.categoryName} · 마감 ${job.closeDate} · 조회 ${job.viewCount}`"
        @click="goDetail(job.jobId)"
      />
    </v-list>
    <p v-else-if="loaded" class="empty">등록된 공고가 없어요.</p>

    <v-pagination v-if="pageCount > 1" v-model="query.page" :length="pageCount" @update:model-value="load" />
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import Path from '@/paths/routingPath.js';
import useAuthStore from '@/stores/useAuthStore.js';
import useCommonStore from '@/stores/useCommonStore.js';
import { actionCategoryList, actionJobList } from '@/composable/actions/useJob.js';
import { showFail } from '@/composable/utils/alertUtil.js';

const PAGE_SIZE = 10;
const router = useRouter();
const authStore = useAuthStore();
const commonStore = useCommonStore();
const query = reactive({ page: 1, keyword: '', categoryCode: null });
const categories = ref([]);
const list = ref([]);
const totalCount = ref(0);
const loaded = ref(false);
const pageCount = computed(() => Math.ceil(totalCount.value / PAGE_SIZE));

const load = async () => {
  commonStore.setLoading(true);
  try {
    const result = await actionJobList({
      page: query.page,
      size: PAGE_SIZE,
      keyword: query.keyword,
      categoryCode: query.categoryCode ?? '',
    });
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    list.value = result.data.list;
    totalCount.value = result.data.totalCount;
  } catch (e) {
    showFail(e.response?.data);
  } finally {
    loaded.value = true;
    commonStore.setLoading(false);
  }
};

const search = () => {
  query.page = 1;
  load();
};

const goDetail = jobId => router.push({ path: Path.job.detail, query: { jobId } });

onMounted(async () => {
  try {
    const result = await actionCategoryList();
    if (result?.code === '0000') categories.value = result.data.list;
  } catch (e) {
    console.error('[job] 분야 목록 실패', e);
  }
  load();
});
</script>
