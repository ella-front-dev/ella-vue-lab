// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { createApp, defineComponent } from 'vue';
import { LIMITS, getStats, reportError, resetReporter, scrub, setNotifier, setSink } from '../errorReporter';
import errorHandler from '@/plugins/errorHandler';

vi.mock('@/composable/utils/alertUtil', () => ({ showAlert: vi.fn() }));
const alertState = { isShow: false };
vi.mock('@/stores/useAlertStore', () => ({ default: () => alertState }));
import { showAlert } from '@/composable/utils/alertUtil';

let sink: Mock;
beforeEach(() => {
  resetReporter();
  sink = vi.fn();
  setSink(sink);
});
afterEach(() => {
  vi.restoreAllMocks();
});

const boom = (msg = 'boom') => new Error(msg);

describe('reportError', () => {
  it('보고 대상에 메시지·스택·위치·경로·시각을 전달한다', () => {
    expect(reportError(boom(), 'window', { now: Date.parse('2026-01-01T00:00:00Z') })).toBe(true);
    const r = sink.mock.calls[0][0];
    expect(r).toMatchObject({ message: 'boom', source: 'window', at: '2026-01-01T00:00:00.000Z' });
    expect(r.stack).toContain('boom');
    expect(typeof r.path).toBe('string');
  });
  it('Error가 아닌 던져진 값도 받는다', () => {
    reportError('문자열 거절', 'promise');
    expect(sink.mock.calls[0][0].message).toBe('문자열 거절');
  });

  it('같은 에러가 10초 안에 반복되면 한 번만, 지나면 다시 보고', () => {
    const e = boom();
    expect(reportError(e, 'w', { now: 0 })).toBe(true);
    expect(reportError(e, 'w', { now: LIMITS.dedupeMs - 1 })).toBe(false);
    expect(reportError(e, 'w', { now: LIMITS.dedupeMs })).toBe(true);
    expect(sink).toHaveBeenCalledTimes(2);
  });
  it('1분에 10건까지만 보고하고 넘는 것은 버리며 개수를 센다', () => {
    for (let i = 0; i < LIMITS.maxPerWindow; i++) expect(reportError(boom(`e${i}`), 'w', { now: i })).toBe(true);
    expect(reportError(boom('e-over'), 'w', { now: 100 })).toBe(false);
    expect(getStats().dropped).toBe(1);
    expect(reportError(boom('e-later'), 'w', { now: LIMITS.windowMs + 100 })).toBe(true); // 창이 지나면 다시
  });

  it('내용을 알 수 없는 Script error.도 무시', () => {
    expect(reportError('Script error.', 'window')).toBe(false);
  });
  it('보고 대상이 Promise를 거절해도 처리 안 된 거절이 생기지 않는다', async () => {
    const seen = vi.fn();
    process.on('unhandledRejection', seen);
    setSink(() => Promise.reject(new Error('sink 거절')));
    reportError(boom(), 'w');
    await new Promise(r => setTimeout(r, 0));
    process.off('unhandledRejection', seen);
    expect(seen).not.toHaveBeenCalled();
  });

  it('취소된 요청과 무해한 ResizeObserver 오류는 무시', () => {
    expect(reportError(Object.assign(new Error('canceled'), { name: 'CanceledError' }), 'promise')).toBe(false);
    expect(reportError(Object.assign(new Error('x'), { code: 'ERR_CANCELED' }), 'promise')).toBe(false);
    expect(reportError('ResizeObserver loop completed with undelivered notifications.', 'window')).toBe(false);
    expect(sink).not.toHaveBeenCalled();
  });

  it('토큰과 쿼리 값은 보고에서 지운다', () => {
    const e = boom('요청 실패 Bearer abc.def-123 /api?token=SECRET&x=1');
    e.stack = 'Error\n    at f (https://h/app.js?v=SECRET2:1:1)';
    reportError(e, 'w');
    const r = sink.mock.calls[0][0];
    expect(JSON.stringify(r)).not.toMatch(/abc\.def|SECRET/);
    expect(r.message).toContain('Bearer ***');
  });
  it('scrub는 값만 가리고 키 이름은 남긴다', () => {
    expect(scrub('/a?token=1&x=2')).toBe('/a?token=***&x=***');
  });
  it('scrub: 해시 조각·Basic 인증·JSON 토큰도 가린다', () => {
    expect(scrub('/cb#access_token=AAA&state=BBB')).toBe('/cb#access_token=***&state=***');
    expect(scrub('Authorization: Basic dXNlcjpwdw==')).toBe('Authorization: Basic ***');
    expect(scrub('{"refreshToken":"RRR","name":"kim"}')).toBe('{"refreshToken":"***","name":"kim"}');
  });

  it('보고 대상이 예외를 던져도 밖으로 퍼지지 않는다', () => {
    setSink(() => {
      throw new Error('sink 고장');
    });
    expect(() => reportError(boom(), 'w')).not.toThrow();
  });
});

describe('사용자 안내', () => {
  it('세션당 한 번만 호출한다', () => {
    const notifier = vi.fn().mockResolvedValue(undefined);
    setNotifier(notifier);
    reportError(boom('a'), 'w');
    reportError(boom('b'), 'w');
    reportError(boom('c'), 'w');
    expect(notifier).toHaveBeenCalledTimes(1);
  });
  it('안내가 실패해도 퍼지지 않는다 (동기·비동기 모두)', async () => {
    setNotifier(() => {
      throw new Error('알림 고장');
    });
    expect(() => reportError(boom('a'), 'w')).not.toThrow();
    resetReporter();
    setSink(sink);
    setNotifier(() => Promise.reject(new Error('알림 거절')));
    expect(() => reportError(boom('b'), 'w')).not.toThrow();
    await Promise.resolve();
  });
  it('안내가 건너뛰어지면(false) 다음 에러 때 다시 시도한다', () => {
    const notifier = vi.fn().mockReturnValueOnce(false).mockResolvedValue(undefined);
    setNotifier(notifier);
    reportError(boom('a'), 'w');
    reportError(boom('b'), 'w');
    reportError(boom('c'), 'w');
    expect(notifier).toHaveBeenCalledTimes(2);
  });
  it('중복·무시로 보고하지 않은 에러는 안내도 하지 않는다', () => {
    const notifier = vi.fn();
    setNotifier(notifier);
    reportError('ResizeObserver loop limit exceeded', 'w');
    expect(notifier).not.toHaveBeenCalled();
  });
});

describe('plugins/errorHandler 연결', () => {
  // install이 window에 단 리스너를 테스트마다 걷어낸다 (쌓이면 호출 횟수 검증이 왜곡됨)
  const added: [string, EventListenerOrEventListenerObject][] = [];
  beforeEach(() => {
    alertState.isShow = false;
    vi.mocked(showAlert).mockClear();
    const orig = window.addEventListener.bind(window);
    vi.spyOn(window, 'addEventListener').mockImplementation((type, fn, opts) => {
      added.push([type, fn]);
      orig(type, fn, opts);
    });
  });
  afterEach(() => {
    for (const [type, fn] of added.splice(0)) window.removeEventListener(type, fn);
  });

  it('안내 창은 한 번만 열리고, 이미 열린 창이 있으면 덮어쓰지 않는다', () => {
    alertState.isShow = true;
    createApp({ template: '<div />' }).use(errorHandler);
    window.dispatchEvent(new ErrorEvent('error', { error: boom('첫째') }));
    expect(showAlert).not.toHaveBeenCalled(); // 열린 창이 있어 건너뜀
    alertState.isShow = false;
    window.dispatchEvent(new ErrorEvent('error', { error: boom('둘째') }));
    window.dispatchEvent(new ErrorEvent('error', { error: boom('셋째') }));
    expect(showAlert).toHaveBeenCalledTimes(1);
  });
  it('각 경로는 리스너가 한 번씩만 달린다', () => {
    createApp({ template: '<div />' }).use(errorHandler);
    expect(added.map(([t]) => t).sort()).toEqual(['error', 'unhandledrejection']);
    window.dispatchEvent(new ErrorEvent('error', { error: boom('하나') }));
    expect(sink).toHaveBeenCalledTimes(1);
  });

  it('Vue 컴포넌트 예외가 모인다', () => {
    const Bad = defineComponent({
      setup() {
        throw boom('렌더 실패');
      },
      template: '<div />',
    });
    const el = document.createElement('div');
    const app = createApp(Bad).use(errorHandler);
    app.mount(el);
    expect(sink.mock.calls[0][0]).toMatchObject({ message: '렌더 실패', source: 'vue:setup function' });
  });
  it('window error 이벤트가 모인다', () => {
    createApp({ template: '<div />' }).use(errorHandler);
    window.dispatchEvent(new ErrorEvent('error', { error: boom('스크립트 오류'), message: '스크립트 오류' }));
    expect(sink.mock.calls.at(-1)[0]).toMatchObject({ message: '스크립트 오류', source: 'window' });
  });
  it('처리 안 된 Promise 거절이 모인다', () => {
    createApp({ template: '<div />' }).use(errorHandler);
    const ev: Event & { reason?: unknown } = new Event('unhandledrejection');
    ev.reason = boom('거절됨');
    window.dispatchEvent(ev);
    expect(sink.mock.calls.at(-1)[0]).toMatchObject({ message: '거절됨', source: 'promise' });
  });
});
