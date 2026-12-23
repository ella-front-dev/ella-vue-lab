// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { RELOAD_GAP_MS, STORAGE_KEY, isChunkLoadError, recoverFromChunkError, resetChunkRecovery } from '../chunkRecovery';
import { reportError, resetReporter, setNotifier, setSink } from '../errorReporter';
import chunkRecovery from '@/plugins/chunkRecovery';

vi.mock('@/composable/utils/alertUtil', () => ({ showAlert: vi.fn() }));
vi.mock('@/stores/useAlertStore', () => ({ default: () => ({ isShow: false }) }));

type TestStorage = Pick<Storage, 'getItem' | 'setItem'> & { data?: Record<string, string> };

const memoryStorage = (initial: Record<string, string> = {}) => {
  const data: Record<string, string> = { ...initial };
  return {
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: unknown) => {
      data[k] = String(v);
    },
    data,
  };
};
const chunkError = () => new TypeError('Failed to fetch dynamically imported module: https://h/assets/Page-abc123.js');

beforeEach(() => {
  resetChunkRecovery();
  resetReporter();
});

describe('isChunkLoadError', () => {
  it('브라우저별 문구를 알아본다', () => {
    for (const m of [
      'Failed to fetch dynamically imported module: /a.js',
      'error loading dynamically imported module: /a.js',
      'Importing a module script failed.',
      'Loading chunk 12 failed.',
      'Loading CSS chunk page-x failed.',
      'Unable to preload CSS for /assets/a.css',
    ]) expect(isChunkLoadError(new Error(m))).toBe(true);
    expect(isChunkLoadError(Object.assign(new Error('x'), { name: 'ChunkLoadError' }))).toBe(true);
  });
  it('일반 오류는 아니다', () => {
    for (const e of [new Error('Network Error'), new Error('Request failed with status code 500'), 'boom', null, undefined]) {
      expect(isChunkLoadError(e)).toBe(false);
    }
  });
});

describe('recoverFromChunkError', () => {
  const setup = (storage: TestStorage = memoryStorage()) => ({ storage, reload: vi.fn(), notify: vi.fn() });

  it('이동 중 첫 실패는 이동하려던 주소로 새로고침하고 시각을 기록한다', () => {
    const p = setup();
    expect(recoverFromChunkError({ target: '/biz/home?tab=1', now: 1000, ...p })).toBe('reloaded');
    expect(p.reload).toHaveBeenCalledWith('/biz/home?tab=1');
    expect(p.notify).not.toHaveBeenCalled();
    expect(p.storage.data![STORAGE_KEY]).toBe('1000');
  });
  it('30초 안에 다시 실패하면 새로고침하지 않고 안내만 한다 (무한 반복 방지)', () => {
    const p = setup(memoryStorage({ [STORAGE_KEY]: '1000' }));
    expect(recoverFromChunkError({ target: '/a', now: 1000 + RELOAD_GAP_MS - 1, ...p })).toBe('notified');
    expect(p.reload).not.toHaveBeenCalled();
    expect(p.notify).toHaveBeenCalledTimes(1);
  });
  it('30초가 지나면 다시 새로고침한다', () => {
    const p = setup(memoryStorage({ [STORAGE_KEY]: '1000' }));
    expect(recoverFromChunkError({ target: '/a', now: 1000 + RELOAD_GAP_MS, ...p })).toBe('reloaded');
  });
  it('저장소를 읽을 수 없으면 새로고침하지 않고 안내만 한다', () => {
    const p = setup({ getItem: () => { throw new Error('막힘'); }, setItem: () => {} });
    expect(recoverFromChunkError({ target: '/a', ...p })).toBe('notified');
    expect(p.reload).not.toHaveBeenCalled();
  });
  it('시각을 기록할 수 없어도 새로고침하지 않는다 (반복을 막을 수 없으므로)', () => {
    const p = setup({ getItem: () => null, setItem: () => { throw new Error('가득 참'); } });
    expect(recoverFromChunkError({ target: '/a', ...p })).toBe('notified');
    expect(p.reload).not.toHaveBeenCalled();
  });
  it('같은 출처의 경로가 아니면 새로고침하지 않는다 (외부 이동 방지)', () => {
    for (const target of ['//evil.example/x', '/\\evil.example', 'https://evil.example', 'relative/path']) {
      const p = setup();
      expect(recoverFromChunkError({ target, now: 1000, ...p })).toBe('notified');
      expect(p.reload).not.toHaveBeenCalled();
    }
  });
  it('새로고침 호출이 실패하면 안내하고, 이후 실패에서도 다시 처리할 수 있다', () => {
    const p = setup();
    p.reload.mockImplementation(() => {
      throw new Error('막힘');
    });
    expect(recoverFromChunkError({ target: '/a', now: 1000, ...p })).toBe('notified');
    expect(p.notify).toHaveBeenCalledTimes(1);
    expect(recoverFromChunkError({ target: '/a', now: 1001, ...p })).toBe('notified'); // ignored로 삼켜지지 않음
  });
  it('이동 중이 아니면(이미 떠 있는 화면) 안내만 한다', () => {
    const p = setup();
    expect(recoverFromChunkError({ target: null, ...p })).toBe('notified');
    expect(p.reload).not.toHaveBeenCalled();
    expect(p.storage.data![STORAGE_KEY]).toBeUndefined();
  });
  it('새로고침을 시작한 뒤 들어온 같은 실패는 무시한다 (안내가 깜빡이지 않게)', () => {
    const p = setup();
    recoverFromChunkError({ target: '/a', now: 1000, ...p });
    expect(recoverFromChunkError({ target: '/a', now: 1001, ...p })).toBe('ignored');
    expect(p.notify).not.toHaveBeenCalled();
    expect(p.reload).toHaveBeenCalledTimes(1);
  });
});

describe('plugins/chunkRecovery (실제 라우터)', () => {
  const makeRouter = () =>
    createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/lazy', component: () => Promise.reject(chunkError()) },
        { path: '/broken', component: () => Promise.reject(new Error('다른 오류')) },
      ],
    });
  const install = (router: Router, deps: { reload: () => void; notify: () => void; storage: TestStorage }) => {
    const listeners: [string, unknown][] = [];
    vi.spyOn(window, 'addEventListener').mockImplementation((t, fn) => {
      listeners.push([t, fn]);
    });
    createApp({ template: '<div />' }).use(chunkRecovery, { router, ...deps });
    vi.restoreAllMocks();
    return listeners;
  };

  it('이동 중 청크 로드 실패면 이동하려던 주소로 새로고침한다', async () => {
    const router = makeRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    install(router, deps);
    await router.push('/lazy').catch(() => {});
    expect(deps.reload).toHaveBeenCalledWith('/lazy');
  });
  it('청크 로드와 관계없는 오류는 건드리지 않는다', async () => {
    const router = makeRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    install(router, deps);
    await router.push('/broken').catch(() => {});
    expect(deps.reload).not.toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
  });
  it('vite:preloadError는 이동 중이 아니면 안내만 한다', () => {
    const router = makeRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    const listeners = install(router, deps);
    (listeners.find(([t]) => t === 'vite:preloadError')![1] as () => void)();
    expect(deps.notify).toHaveBeenCalledTimes(1);
    expect(deps.reload).not.toHaveBeenCalled();
  });

  // 파일을 받는 중인 느린 화면. fail()로 청크 오류와 함께 끝낸다
  const slowRouter = () => {
    let fail: (() => void) | undefined;
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/slow', component: () => new Promise((_, reject) => (fail = () => reject(chunkError()))) },
      ],
    });
    return { router, fail: () => fail!() };
  };
  const tick = () => new Promise(r => setTimeout(r, 0));

  it('이동 중 vite:preloadError가 오면 이동하려던 주소로 새로고침하고, 뒤이은 router 오류는 중복 처리하지 않는다', async () => {
    const { router, fail } = slowRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    const listeners = install(router, deps);
    const nav = router.push('/slow').catch(() => {});
    await tick(); // 가드를 지나 화면 파일을 받는 중
    (listeners.find(([t]) => t === 'vite:preloadError')![1] as () => void)();
    expect(deps.reload).toHaveBeenCalledWith('/slow');
    fail();
    await nav;
    expect(deps.reload).toHaveBeenCalledTimes(1);
    expect(deps.notify).not.toHaveBeenCalled();
  });
  it('다른 이동이 앞선 이동을 취소해도 새 이동의 목적지를 지우지 않는다', async () => {
    const { router } = slowRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    const listeners = install(router, deps);
    router.push('/slow').catch(() => {});
    await tick();
    await router.push('/'); // /slow를 취소하고 성공
    (listeners.find(([t]) => t === 'vite:preloadError')![1] as () => void)();
    expect(deps.reload).not.toHaveBeenCalled(); // 이동이 끝났으므로 안내만
    expect(deps.notify).toHaveBeenCalledTimes(1);
  });
  it('이동이 성공하면 이동 목적지를 비워 이후 실패는 안내만 한다', async () => {
    const router = makeRouter();
    const deps = { reload: vi.fn(), notify: vi.fn(), storage: memoryStorage() };
    const listeners = install(router, deps);
    await router.push('/');
    (listeners.find(([t]) => t === 'vite:preloadError')![1] as () => void)();
    expect(deps.reload).not.toHaveBeenCalled();
    expect(deps.notify).toHaveBeenCalledTimes(1);
  });
});

describe('전역 에러 보고와의 관계', () => {
  it('청크 로드 실패는 기록하지만 일반 안내 창은 띄우지 않는다', () => {
    const sink = vi.fn();
    const notifier = vi.fn();
    setSink(sink);
    setNotifier(notifier);
    reportError(chunkError(), 'promise');
    expect(sink).toHaveBeenCalledTimes(1);
    expect(notifier).not.toHaveBeenCalled();
    reportError(new Error('일반 오류'), 'promise');
    expect(notifier).toHaveBeenCalledTimes(1); // 일반 오류는 여전히 안내
  });
});
