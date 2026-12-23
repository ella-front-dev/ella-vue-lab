<template>
  <section class="ly-contents job-list-page">
    <div class="cont-block-inner">
      <h1 class="job-page-title">채용 공고</h1>

      <eds-form class="search job-card" @submit.prevent="search">
        <div class="search-category">
          <eds-select v-model="query.categoryCode" :options="categoryOptions" label="분야" hide-label />
        </div>
        <div class="search-keyword">
          <eds-input
            :model-value="query.keyword"
            label="제목 검색"
            placeholder="제목 검색"
            hide-label
            @update:model-value="query.keyword = $event.trim()"
          />
        </div>
        <eds-button type="submit" variant="primary">검색</eds-button>
      </eds-form>

      <div class="job-card job-list-card">
        <div class="list-head">
          <p class="total">전체 {{ totalCount }}건</p>
        </div>

        <eds-list v-if="list.length" divided>
          <eds-list-item
            v-for="job in list"
            :key="job.jobId"
            :href="detailHref(job.jobId)"
            :subtitle="`${job.categoryName} · 마감 ${job.closeDate} · 조회 ${job.viewCount}`"
            @click="onItemClick($event, job.jobId)"
          >
            {{ job.title }}
          </eds-list-item>
        </eds-list>
        <p v-else-if="loaded" class="list-empty">등록된 공고가 없어요.</p>
      </div>

      <eds-pagination v-if="pageCount > 1" v-model:page="query.page" :page-count="pageCount" @update:page="load" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { EdsButton, EdsForm, EdsInput, EdsList, EdsListItem, EdsPagination, EdsSelect } from '@ella-ds/vue';
import Path from '@/paths/routingPath';
import useCommonStore from '@/stores/useCommonStore';
import { actionCategoryList, actionJobList } from '@/composable/actions/useJob';
import { showFail } from '@/composable/utils/alertUtil';
import type { ApiError, Category, Job } from '@/types';

const PAGE_SIZE = 10;
const router = useRouter();
const commonStore = useCommonStore();
const query = reactive({ page: 1, keyword: '', categoryCode: '' });
const categories = ref<Category[]>([]);
// 값이 빈 문자열인 "전체" 항목이 선택 해제 역할을 한다 (EdsSelect의 placeholder는 비활성이라 다시 고를 수 없다)
const categoryOptions = computed(() => [
  { value: '', label: '전체' },
  ...categories.value.map(c => ({ value: c.categoryCode, label: c.categoryName })),
]);
const list = ref<Job[]>([]);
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
      categoryCode: query.categoryCode,
    });
    if (result?.code !== '0000') {
      showFail(result);
      return;
    }
    list.value = result.data!.list;
    totalCount.value = result.data!.totalCount;
  } catch (e) {
    showFail((e as ApiError).response?.data);
  } finally {
    loaded.value = true;
    commonStore.setLoading(false);
  }
};

const search = () => {
  query.page = 1;
  load();
};

const detailLocation = (jobId: number) => ({ path: Path.job.detail, query: { jobId } });
const detailHref = (jobId: number) => router.resolve(detailLocation(jobId)).href;

// 항목은 링크(<a>)라 새 탭 열기 등 수정 키가 눌린 클릭은 브라우저에 맡기고, 일반 클릭만 앱 안에서 이동한다
// EdsListItem이 라우터 이동을 지원하면 이 처리는 필요 없다
const onItemClick = (event: MouseEvent, jobId: number) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  router.push(detailLocation(jobId));
};

onMounted(async () => {
  try {
    const result = await actionCategoryList();
    if (result?.code === '0000') categories.value = result.data!.list;
  } catch (e) {
    console.error('[job] 분야 목록 실패', e);
  }
  load();
});
</script>
