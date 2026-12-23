import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { type AxiosAdapter } from 'axios';
import { RETRY, isRetryable, parseRetryAfter, retryDelay, retryRequest, sleep, type RetryConfig, type RetryError } from '../retry';

type ErrOptions = { method?: string; status?: number; code?: string; headers?: Record<string, string>; signal?: AbortSignal };

// 재시도 판단에 쓰는 값만 채운 가짜 axios 오류
const err = ({ method = 'get', status, code, headers, signal }: ErrOptions = {}) =>
  ({
    code,
    config: { method, signal },
    response: status ? { status, headers: headers ?? {} } : undefined,
  }) as unknown as RetryError & { config: RetryConfig };
const mid = () => 0.5; // jitter 0

describe('isRetryable', () => {
  it('GET의 네트워크 오류와 429·502·503·504만 대상', () => {
    expect(isRetryable(err({ code: 'ERR_NETWORK' }))).toBe(true);
    for (const s of [429, 502, 503, 504]) expect(isRetryable(err({ status: s }))).toBe(true);
  });
  it('그 밖의 상태·타임아웃은 대상 아님', () => {
    for (const s of [400, 401, 404, 500]) expect(isRetryable(err({ status: s }))).toBe(false);
    expect(isRetryable(err({ code: 'ECONNABORTED' }))).toBe(false);
  });
  it('GET이 아니면 대상 아님', () => {
    for (const method of ['post', 'put', 'delete', 'PATCH']) {
      expect(isRetryable(err({ method, status: 503 }))).toBe(false);
    }
  });
  it('취소된 요청은 대상 아님', () => {
    const ctrl = new AbortController();
    ctrl.abort();
    expect(isRetryable(err({ code: 'ERR_NETWORK', signal: ctrl.signal }))).toBe(false);
    expect(isRetryable(err({ code: 'ERR_CANCELED' }))).toBe(false);
  });
});

describe('parseRetryAfter', () => {
  it('초 단위 숫자', () => expect(parseRetryAfter('5')).toBe(5000));
  it('날짜', () => {
    const now = Date.parse('2026-01-01T00:00:00Z');
    expect(parseRetryAfter('Thu, 01 Jan 2026 00:00:07 GMT', now)).toBe(7000);
    expect(parseRetryAfter('Wed, 31 Dec 2025 23:59:00 GMT', now)).toBe(0); // 이미 지난 시각
  });
  it('없거나 읽을 수 없으면 null', () => {
    for (const v of [undefined, null, '', 'abc']) expect(parseRetryAfter(v)).toBeNull();
  });
  it('숫자도 날짜 이름도 아닌 값은 날짜로 읽지 않는다', () => {
    for (const v of ['1.5', '-1', '2026-01-01']) expect(parseRetryAfter(v)).toBeNull();
  });
});

describe('retryDelay', () => {
  it('백오프: 매번 두 배', () => {
    expect(retryDelay(1, err({ status: 503 }), { random: mid })).toBe(500);
    expect(retryDelay(2, err({ status: 503 }), { random: mid })).toBe(1000);
  });
  it('jitter는 ±30% 안', () => {
    expect(retryDelay(1, err({ status: 503 }), { random: () => 0 })).toBe(350);
    expect(retryDelay(1, err({ status: 503 }), { random: () => 1 })).toBe(650);
  });
  it('Retry-After가 있으면 그 값을 쓴다', () => {
    expect(retryDelay(1, err({ status: 429, headers: { 'retry-after': '3' } }), { random: mid })).toBe(3000);
  });
  it('Retry-After 0이어도 최소 대기는 둔다', () => {
    expect(retryDelay(1, err({ status: 429, headers: { 'retry-after': '0' } }))).toBe(RETRY.minMs);
  });
  it('Retry-After가 상한을 넘으면 null(재시도 안 함)', () => {
    const e = err({ status: 429, headers: { 'retry-after': String(RETRY.capMs / 1000 + 1) } });
    expect(retryDelay(1, e)).toBeNull();
  });
});

describe('retryRequest', () => {
  const ok = () => vi.fn().mockResolvedValue('ok');
  const nowait = () => vi.fn().mockResolvedValue('done');

  it('재시도해서 성공하면 결과를 돌려주고 횟수를 센다', async () => {
    const instance = ok();
    const e = err({ status: 503 });
    await expect(retryRequest(instance, e, { random: mid, wait: nowait() })).resolves.toBe('ok');
    expect(instance).toHaveBeenCalledTimes(1);
    expect(e.config.retryCount).toBe(1);
  });
  it('최대 횟수(2회)를 넘으면 원래 오류', async () => {
    const instance = ok();
    const e = err({ status: 503 });
    e.config.retryCount = RETRY.max;
    await expect(retryRequest(instance, e, { wait: nowait() })).rejects.toBe(e);
    expect(instance).not.toHaveBeenCalled();
  });
  it('POST는 재시도하지 않는다', async () => {
    const instance = ok();
    const e = err({ method: 'post', status: 503 });
    await expect(retryRequest(instance, e, { wait: nowait() })).rejects.toBe(e);
    expect(instance).not.toHaveBeenCalled();
  });
  it('Retry-After 상한 초과면 기다리지 않고 원래 오류', async () => {
    const wait = nowait();
    const e = err({ status: 429, headers: { 'retry-after': '3600' } });
    await expect(retryRequest(ok(), e, { wait })).rejects.toBe(e);
    expect(wait).not.toHaveBeenCalled();
  });
  it('기다리는 중 취소되면 재시도하지 않고 취소 오류를 던진다', async () => {
    const instance = ok();
    const e = err({ status: 503 });
    const thrown = await retryRequest(instance, e, { wait: vi.fn().mockResolvedValue('aborted') }).catch(x => x);
    expect(axios.isCancel(thrown)).toBe(true); // 호출부의 취소 처리에 걸린다
    expect(instance).not.toHaveBeenCalled();
  });
  it('기다린 시간은 백오프 값', async () => {
    const wait = nowait();
    await retryRequest(ok(), err({ status: 502 }), { random: mid, wait });
    expect(wait.mock.calls[0][0]).toBe(500);
  });
});

// 실제 axios 인스턴스와 어댑터로: 재요청에서 retryCount가 유지되는지, 호출 횟수가 맞는지
describe('axios 연동', () => {
  const make = (responses: number[], headers: Record<string, string> = {}) => {
    let calls = 0;
    const instance = axios.create({
      adapter: (config => {
        const status = responses[calls++];
        if (status === 200) return Promise.resolve({ status, data: { ok: true }, headers: {}, config, statusText: 'OK' });
        const response = { status, headers, data: {}, config, statusText: '' };
        return Promise.reject(new axios.AxiosError('fail', 'ERR_BAD_RESPONSE', config, null, response));
      }) as AxiosAdapter,
    });
    instance.interceptors.response.use(r => r, e => (axios.isCancel(e) ? Promise.reject(e) : retryRequest(instance, e, { wait: async () => 'done' })));
    return { instance, calls: () => calls };
  };

  it('503 → 503 → 200이면 3번 호출하고 성공', async () => {
    const { instance, calls } = make([503, 503, 200]);
    await expect(instance.get('/x')).resolves.toMatchObject({ data: { ok: true } });
    expect(calls()).toBe(3);
  });
  it('계속 503이면 총 3번(처음 + 재시도 2회)에서 멈춘다', async () => {
    const { instance, calls } = make([503, 503, 503, 503]);
    await expect(instance.get('/x')).rejects.toMatchObject({ response: { status: 503 } });
    expect(calls()).toBe(3);
  });
  it('POST는 한 번만 호출', async () => {
    const { instance, calls } = make([503, 200]);
    await expect(instance.post('/x', {})).rejects.toMatchObject({ response: { status: 503 } });
    expect(calls()).toBe(1);
  });
});

describe('sleep', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('시간이 지나면 done', async () => {
    vi.useFakeTimers();
    const p = sleep(1000);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(p).resolves.toBe('done');
  });
  it('취소하면 바로 aborted', async () => {
    vi.useFakeTimers();
    const ctrl = new AbortController();
    const p = sleep(60000, ctrl.signal);
    ctrl.abort();
    await expect(p).resolves.toBe('aborted');
  });
  it('이미 취소된 신호면 기다리지 않는다', async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    await expect(sleep(60000, ctrl.signal)).resolves.toBe('aborted');
  });
});
