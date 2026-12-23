import type { App } from 'vue';
import { showAlert } from '@/composable/utils/alertUtil';
import { reportError, setNotifier } from '@/composable/utils/errorReporter';
import useAlertStore from '@/stores/useAlertStore';

const isDev = import.meta.env.MODE === 'dev';

// 처리되지 않은 에러를 errorReporter 한곳으로 모은다
// 개발 모드(MSW)에서는 안내 창 없이 콘솔에만 남기고, Vue 기본 출력을 대신하므로 원본 에러도 그대로 찍는다 (중복 제거·개수 제한에 가려지지 않게)
export default {
  install(app: App) {
    app.config.errorHandler = (err, _instance, info) => {
      if (isDev) console.error(`[vue] ${info}`, err);
      reportError(err, `vue:${info}`);
    };
    window.addEventListener('error', e => reportError(e.error ?? e.message, 'window'));
    window.addEventListener('unhandledrejection', e => reportError(e.reason, 'promise'));

    if (!isDev) {
      // 알림·확인 창은 앱 전체가 하나를 같이 쓰므로, 이미 열려 있으면 덮어쓰지 않고 건너뛴다(false → 다음 에러 때 다시 시도)
      setNotifier(() => (useAlertStore().isShow ? false : showAlert({ contents: ['문제가 생겼어요.', '화면을 새로고침해 주세요.'] })));
    }
  },
};
