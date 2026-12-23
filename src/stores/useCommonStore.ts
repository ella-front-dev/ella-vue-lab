import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

// 로딩 표시: 겹친 요청은 수를 세어 모두 끝나야 사라진다
const useCommonStore = defineStore('common', () => {
  const loadCount = ref(0);
  const isLoading = computed(() => loadCount.value > 0);

  const setLoading = (on: boolean) => {
    if (on) loadCount.value += 1;
    else if (loadCount.value > 0) loadCount.value -= 1;
  };

  return { isLoading, setLoading };
});

export default useCommonStore;
