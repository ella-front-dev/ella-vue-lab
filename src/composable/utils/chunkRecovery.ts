/*
 * 화면 파일(청크) 로드 실패 복구
 * - 상황: 새 버전이 배포되면 옛 해시 파일이 사라져, 열어 둔 화면에서 다른 화면으로 이동할 때 파일을 못 받는다 (네트워크 끊김도 같은 오류)
 * - 복구: 이동 중이었다면 이동하려던 주소로 한 번 새로고침해서 새 파일을 받는다
 * - 무한 새로고침 방지: 30초 안에 이미 새로고침했거나 기록을 남길 수 없으면 새로고침하지 않고 안내만 한다
 * - 이동 중이 아니면(이미 떠 있는 화면에서의 실패) 작성 중인 내용을 지우지 않도록 안내만 한다
 * 연결은 plugins/chunkRecovery.ts
 */
export const RELOAD_GAP_MS = 30000;
export const STORAGE_KEY = 'chunkReloadAt';

// 브라우저마다 문구가 다르다
const PATTERNS = [
  /Failed to fetch dynamically imported module/i, // Chrome·Edge
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Loading (CSS )?chunk [\w-]+ failed/i, // 번들러 공통
  /Unable to preload CSS/i, // Vite
];

// 던져진 값은 Error가 아닐 수도 있어 필요한 속성만 본다
type ErrorLike = { name?: string; message?: string } | null | undefined;

export const isChunkLoadError = (error: unknown): boolean =>
  (error as ErrorLike)?.name === 'ChunkLoadError' || PATTERNS.some(re => re.test((error as ErrorLike)?.message ?? String(error ?? '')));

let reloading = false; // 새로고침을 시작한 뒤 같은 실패가 또 들어와도 안내를 띄우지 않는다
export const resetChunkRecovery = () => {
  reloading = false;
};

const defaultStorage = () => globalThis.sessionStorage;

/**
 * target: 이동하려던 주소(이동 중일 때만). reload·notify는 호출하는 쪽이 정한다
 */
export const recoverFromChunkError = ({
  target,
  now = Date.now(),
  storage,
  reload,
  notify,
}: {
  target?: string | null;
  now?: number;
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
  reload: (target: string) => void;
  notify: () => void;
}): 'reloaded' | 'notified' | 'ignored' => {
  if (reloading) return 'ignored';

  const giveUp = (): 'notified' => {
    notify();
    return 'notified';
  };
  // 같은 출처의 경로만 허용한다. `//host`·`/\host`는 브라우저가 외부 주소로 읽는다
  if (!target || !/^\/(?![/\\])/.test(target)) return giveUp();

  try {
    const store = storage ?? defaultStorage();
    const saved = store.getItem(STORAGE_KEY);
    const last = saved == null ? -Infinity : Number(saved); // 기록이 없으면 처음
    if (now - last < RELOAD_GAP_MS) return giveUp();
    store.setItem(STORAGE_KEY, String(now)); // 기록을 남길 수 없으면 새로고침 반복을 막을 수 없으므로 아래에서 안내만
  } catch {
    return giveUp();
  }

  reloading = true;
  try {
    reload(target);
  } catch {
    reloading = false; // 이동이 막혔으면 이후 실패에서 안내라도 띄울 수 있게
    return giveUp();
  }
  return 'reloaded';
};
