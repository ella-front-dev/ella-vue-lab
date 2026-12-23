/*
 * 처리되지 않은 에러를 한곳에서 받는 마지막 그물
 * - 받는 것: Vue 컴포넌트 예외, window 'error', 처리 안 된 Promise 거절 (연결은 plugins/errorHandler.ts)
 * - 받지 않는 것: 화면이 try/catch로 이미 처리한 에러, API 응답 실패(showFail). 메시지는 그 호출 지점이 정한다
 * - 하는 일: 걸러내기(취소·무해한 오류) → 같은 에러 반복 제거 → 개수 제한 → 민감한 값 지우기 → 보고 대상(sink)에 전달
 *   → 사용자 안내는 세션당 한 번
 * - 보고 대상은 기본이 console.error. 서버가 생기면 setSink()로 바꾼다
 */
import { isChunkLoadError } from './chunkRecovery';

export const LIMITS = {
  dedupeMs: 10000, // 같은 에러는 이 시간 안에 한 번만
  windowMs: 60000, // 이 시간 동안
  maxPerWindow: 10, // 이 건수까지만 보고 (넘으면 버리고 개수만 센다)
};

// 무해하다고 알려진 브라우저 오류와 취소된 요청
// 'Script error.'는 다른 출처 스크립트의 오류라 내용을 알 수 없어 쓸모가 없다
const IGNORED_MESSAGES = [/ResizeObserver loop/i, /^Script error\.?$/i];
// 던져진 값은 Error가 아닐 수도 있어 필요한 속성만 본다
type ErrorLike = { name?: string; code?: string; message?: unknown; stack?: unknown } | null | undefined;

export interface ErrorReport {
  message: string;
  stack: string;
  source: string;
  path: string;
  at: string;
}

const isIgnored = (error: ErrorLike, message: string) =>
  error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED' || IGNORED_MESSAGES.some(re => re.test(message));

// 토큰·쿼리·해시 값은 보고에 남기지 않는다 (키 이름은 남겨 어떤 값이었는지 알 수 있게)
export const scrub = (text: unknown): string =>
  String(text ?? '')
    .replace(/(Bearer|Basic)\s+[\w.~+/=-]+/gi, '$1 ***')
    .replace(/([?&#][^=\s&#]+)=[^&#\s)]*/g, '$1=***')
    .replace(/("(?:access_?token|refresh_?token|token|password|secret|authorization)"\s*:\s*)"[^"]*"/gi, '$1"***"');

const defaultSink = (report: ErrorReport) => console.error('[error]', report.source, report.message, report.stack);

let sink = defaultSink;
// 안내를 건너뛰면 false를 돌려준다 (다음 에러 때 다시 시도)
let notifier: (() => unknown) | null = null;
let recent = new Map<string, number>(); // key → 마지막 보고 시각
let times: number[] = []; // 보고한 시각들 (개수 제한용)
let dropped = 0;
let notified = false;

export const setSink = (fn: ((report: ErrorReport) => unknown) | null | undefined) => {
  sink = fn ?? defaultSink;
};
// 사용자 안내. 세션당 한 번만 호출된다
export const setNotifier = (fn: (() => unknown) | null) => {
  notifier = fn;
};
export const getStats = () => ({ dropped });
export const resetReporter = () => {
  sink = defaultSink;
  notifier = null;
  recent = new Map();
  times = [];
  dropped = 0;
  notified = false;
};

const safely = <T>(fn: () => T): T | undefined => {
  try {
    return fn();
  } catch {
    // 보고하다 실패해도 다시 에러를 만들지 않는다 (무한 반복 방지)
  }
};

/**
 * @param error Error 또는 던져진 값
 * @param source 어디서 잡혔는지 (예: 'vue:setup function', 'window', 'promise')
 * @returns 보고했으면 true
 */
export const reportError = (error: unknown, source: string, { now = Date.now() }: { now?: number } = {}): boolean => {
  const err = error as ErrorLike;
  const message = scrub(err?.message ?? error);
  if (isIgnored(err, message)) return false;

  const stack = scrub(err?.stack ?? '');
  const key = `${message}|${stack.split('\n').slice(0, 3).join('|')}`;

  if (now - (recent.get(key) ?? -Infinity) < LIMITS.dedupeMs) return false;
  times = times.filter(t => now - t < LIMITS.windowMs);
  if (times.length >= LIMITS.maxPerWindow) {
    dropped += 1;
    return false;
  }

  for (const [k, t] of recent) if (now - t >= LIMITS.dedupeMs) recent.delete(k);
  recent.set(key, now);
  times.push(now);

  const report: ErrorReport = {
    message,
    stack,
    source,
    path: globalThis.location?.pathname ?? '', // 쿼리·해시는 빼고 경로만
    at: new Date(now).toISOString(),
  };
  safely(() => Promise.resolve(sink(report)).catch(() => {})); // sink가 Promise를 거절해도 다시 에러가 되지 않게

  // 안내가 건너뛰어지면(false) 세션당 한 번의 기회를 쓰지 않은 것으로 본다
  // 화면 파일 로드 실패는 기록만 하고, 사용자 안내는 복구(plugins/chunkRecovery)가 맡는다
  if (!notified && notifier && !isChunkLoadError(error)) {
    const result = safely(() => notifier!());
    if (result !== false) {
      notified = true;
      safely(() => Promise.resolve(result).catch(() => {}));
    }
  }
  return true;
};
