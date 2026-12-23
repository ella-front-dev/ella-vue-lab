import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface AlertParams {
  type?: 'alert' | 'confirm';
  title?: string;
  contents?: string[];
  confirmText?: string;
  cancelText?: string;
}

// 알림·확인 창 하나를 앱 전체가 같이 쓴다. 열 때는 alertUtil.showAlert()
const useAlertStore = defineStore('alert', () => {
  const isShow = ref(false);
  const type = ref<'alert' | 'confirm'>('alert');
  const title = ref('');
  const contents = ref<string[]>([]);
  const confirmText = ref('확인');
  const cancelText = ref('취소');
  let resolver: ((confirmed: boolean) => void) | null = null;

  const open = (params: AlertParams = {}): Promise<boolean> => {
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

  const close = (confirmed: boolean) => {
    isShow.value = false;
    resolver?.(confirmed);
    resolver = null;
  };

  return { isShow, type, title, contents, confirmText, cancelText, open, close };
});

export default useAlertStore;
