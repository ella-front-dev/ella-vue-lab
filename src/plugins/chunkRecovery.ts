import type { App } from 'vue';
import type { Router, RouteLocationNormalized } from 'vue-router';
import { showAlert } from '@/composable/utils/alertUtil';
import { isChunkLoadError, recoverFromChunkError } from '@/composable/utils/chunkRecovery';
import useAlertStore from '@/stores/useAlertStore';

// 알림·확인 창은 앱 전체가 하나를 같이 쓰므로, 이미 열려 있으면 덮어쓰지 않는다
const defaultNotify = () => {
  if (useAlertStore().isShow) return;
  showAlert({ contents: ['새 버전이 있어요.', '화면을 새로고침해 주세요.'] });
};
const defaultReload = (target: string) => window.location.assign(target);

// 화면 이동 중 화면 파일을 못 받으면(router.onError, Vite의 vite:preloadError) 새로고침으로 복구한다
export default {
  install(
    _app: App,
    {
      router,
      notify = defaultNotify,
      reload = defaultReload,
      storage,
      now,
    }: {
      router: Router;
      notify?: () => void;
      reload?: (target: string) => void;
      storage?: Pick<Storage, 'getItem' | 'setItem'>;
      now?: number;
    } = {} as { router: Router }, // 전환 전처럼 옵션 없이 불러도 구조 분해에서 멈추지 않게 둔다
  ) {
    let pendingTarget: string | null = null; // 지금 이동하려는 주소. 이동 중이 아니면 null
    const recover = (target: string | null | undefined) => recoverFromChunkError({ target, notify, reload, storage, now });

    router.beforeEach(to => {
      pendingTarget = to.fullPath;
    });
    // 이동 A가 이동 B에 취소될 때 A의 마무리가 B의 목적지를 지우지 않도록, 같은 주소일 때만 비운다
    const clear = (to: RouteLocationNormalized | undefined) => {
      if (!to || pendingTarget === to.fullPath) pendingTarget = null;
    };
    router.afterEach(to => clear(to));
    router.onError((error, to) => {
      const target = to?.fullPath ?? pendingTarget;
      clear(to);
      if (isChunkLoadError(error)) recover(target);
    });
    window.addEventListener('vite:preloadError', () => recover(pendingTarget));
  },
};
