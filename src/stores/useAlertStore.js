import { defineStore } from 'pinia';
import { ref } from 'vue';

// 알림·확인 창 하나를 앱 전체가 같이 쓴다. 열 때는 alertUtil.showAlert()
const useAlertStore = defineStore('alert', () => {
  const isShow = ref(false);
  const type = ref('alert'); // 'alert' | 'confirm'
  const title = ref('');
  const contents = ref([]);
  const confirmText = ref('확인');
  const cancelText = ref('취소');
  let resolver = null;

  const open = (params = {}) => {
    type.value = params.type ?? 'alert';
    title.value = params.title ?? '';
    contents.value = params.contents ?? [];
    confirmText.value = params.confirmText ?? '확인';
    cancelText.value = params.cancelText ?? '취소';
    isShow.value = true;
    return new Promise(resolve => {
      resolver = resolve;
    });
  };

  const close = confirmed => {
    isShow.value = false;
    resolver?.(confirmed);
    resolver = null;
  };

  return { isShow, type, title, contents, confirmText, cancelText, open, close };
});

export default useAlertStore;
