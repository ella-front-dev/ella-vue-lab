import { CanceledError, type AxiosError, type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

// 재시도 횟수를 요청 설정에 적어 둔다
export type RetryConfig = InternalAxiosRequestConfig & { retryCount?: number };
export type RetryError = AxiosError & { config?: RetryConfig };

/*
 * GET 요청 재시도. 일시적인 서버·네트워크 문제만 대상으로 하고, 백오프(점점 늘리는 대기) + jitter(무작위 흔들기)로 기다린다
 * - 대상: GET만 (POST·PUT·DELETE는 같은 요청이 두 번 실행될 수 있어 하지 않는다)
 * - 조건: 네트워크 오류, 응답 429·502·503·504. 타임아웃은 이미 오래 기다렸으므로 하지 않는다
 * - 응답에 Retry-After가 있으면(주로 429·503) 그 시간만큼 기다리고, 상한을 넘으면 재시도하지 않는다. 같은 도메인이 아니면 서버가 헤더를 노출해야 읽힌다
 * - 요청이 취소(AbortSignal)되면 즉시 멈춘다
 */
export const RETRY = {
  max: 2, // 재시도 횟수 (처음 시도를 빼고)
  baseMs: 500, // 첫 재시도 전 대기. 매번 두 배
  jitter: 0.3, // 대기 시간을 ±30% 흔든다
  capMs: 10000, // Retry-After 상한
  minMs: 250, // Retry-After가 0이어도 이만큼은 기다린다 (바로 다시 보내지 않게)
  statuses: [429, 502, 503, 504],
};

export const isRetryable = (error: RetryError): boolean => {
  const method = (error.config?.method ?? 'get').toUpperCase();
  if (method !== 'GET') return false;
  if (error.code === 'ERR_CANCELED' || error.config?.signal?.aborted) return false;
  if (!error.response) return error.code === 'ERR_NETWORK';
  return RETRY.statuses.includes(error.response.status);
};

// Retry-After는 초(숫자) 또는 날짜. 읽을 수 없으면 null
export const parseRetryAfter = (value: unknown, now: number = Date.now()): number | null => {
  if (value == null || value === '') return null;
  const text = String(value).trim();
  if (/^\d+$/.test(text)) return Number(text) * 1000;
  if (!/[A-Za-z]/.test(text)) return null; // 날짜는 요일·월 이름이 있는 형식만 ("1.5"·"-1"을 날짜로 읽지 않게)
  const at = Date.parse(text);
  return Number.isNaN(at) ? null : Math.max(0, at - now);
};

// attempt: 1부터 센 재시도 번호. null이면 재시도하지 않는다
export const retryDelay = (
  attempt: number,
  error: RetryError,
  { random = Math.random, now = Date.now() }: { random?: () => number; now?: number } = {},
): number | null => {
  const fromServer = parseRetryAfter(error.response?.headers?.['retry-after'], now);
  if (fromServer != null) return fromServer > RETRY.capMs ? null : Math.max(fromServer, RETRY.minMs);
  const base = RETRY.baseMs * 2 ** (attempt - 1);
  return Math.round(base * (1 + (random() * 2 - 1) * RETRY.jitter));
};

// 취소되면 기다리는 도중에도 바로 끝낸다 (끝난 이유를 resolve 값으로 알려 준다)
export const sleep = (ms: number, signal?: AbortSignal | null): Promise<'aborted' | 'done'> =>
  new Promise(resolve => {
    if (signal?.aborted) return resolve('aborted');
    const onAbort = () => {
      clearTimeout(timer);
      resolve('aborted');
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve('done');
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });

/**
 * 재시도할 수 있으면 같은 요청을 다시 보내고 그 결과를, 아니면 원래 오류를 거절로 돌려준다
 * @param instance 요청을 다시 보낼 axios 인스턴스
 */
export const retryRequest = async (
  instance: AxiosInstance | ((config: RetryConfig) => Promise<AxiosResponse>),
  error: RetryError,
  {
    random,
    now,
    wait = sleep,
  }: { random?: () => number; now?: number; wait?: (ms: number, signal?: AbortSignal | null) => Promise<'aborted' | 'done'> } = {},
): Promise<AxiosResponse> => {
  const config = error.config;
  const attempt = (config?.retryCount ?? 0) + 1;
  if (!config || attempt > RETRY.max || !isRetryable(error)) throw error;
  const delay = retryDelay(attempt, error, { random, now });
  if (delay == null) throw error;
  if ((await wait(delay, config.signal as AbortSignal | undefined)) === 'aborted') throw new CanceledError('canceled', config, error.request); // 호출부가 취소로 걸러내게
  config.retryCount = attempt;
  return instance(config);
};
