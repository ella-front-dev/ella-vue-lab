/*
 * V-A 여러 API 병렬 호출과 부분 실패 (연습장 데모용 순수 로직)
 * 원본 방식: Promise.all + 하나라도 실패하면 화면 전체 실패
 * 현재 방식: Promise.allSettled + 꼭 있어야 하는 영역(required)과 없어도 되는 영역(optional)을 나눈다
 * 화면·DOM과 무관하다. 가짜 API는 기다리는 함수(wait)를 주입받아 테스트에서 바로 끝나게 한다
 */

export const OK = '0000';

// 데모에 쓰는 가짜 영역. required면 이 영역 없이는 화면을 그릴 수 없다
export const AREAS = [
  { key: 'company', label: '회사 정보', required: true },
  { key: 'jobs', label: '공고 현황', required: true },
  { key: 'notices', label: '공지사항', required: false },
  { key: 'talents', label: '추천 인재', required: false },
];

export const SAMPLE_DATA: {
  company: { name: string };
  jobs: { list: string[] };
  notices: { list: string[] };
  talents: { list: string[] };
} = {
  company: { name: '예시 회사' },
  jobs: { list: [] }, // 공고가 0건인 회사: 이때만 "아직 등록한 공고가 없어요"가 맞다
  notices: { list: ['연말 점검 안내', '이용 약관 개정'] },
  talents: { list: ['인재 A', '인재 B'] },
};

export type AreaKey = keyof typeof SAMPLE_DATA;
export type LoadedData = Partial<typeof SAMPLE_DATA>;
export type FakeMode = 'ok' | 'fail' | 'slow' | 'throw';
export interface FakeResponse {
  code: string;
  data?: (typeof SAMPLE_DATA)[AreaKey];
  msg?: string;
}
export type FakeCalls = Record<string, () => Promise<FakeResponse>>;

const defaultWait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 가짜 API 하나. mode: 'ok' | 'fail' | 'slow'(늦게 성공) | 'throw'(네트워크 오류처럼 reject)
 */
export const makeFakeApi =
  (
    key: string,
    mode: FakeMode | string,
    { wait = defaultWait, fastMs = 200, slowMs = 1500 }: { wait?: (ms: number) => Promise<unknown>; fastMs?: number; slowMs?: number } = {},
  ) =>
  async (): Promise<FakeResponse> => {
  await wait(mode === 'slow' ? slowMs : fastMs);
  if (mode === 'throw') throw new Error(`${key} 네트워크 오류`);
  if (mode === 'fail') return { code: 'E500', msg: `${key} 조회 실패` };
  return { code: OK, data: SAMPLE_DATA[key as AreaKey] };
};

/**
 * 원본 방식: 전부 기다린 뒤 하나라도 실패면 전체 실패. 성공한 영역도 버린다
 * reject가 하나라도 나면 Promise.all 자체가 reject되므로 catch로 실패 처리
 */
export const loadAllOrNothing = async (calls: FakeCalls): Promise<{ failed: boolean; data: LoadedData; failedKeys: string[] }> => {
  const keys = Object.keys(calls);
  try {
    const results = await Promise.all(keys.map(k => calls[k]()));
    const failedKeys = keys.filter((_, i) => results[i]?.code !== OK);
    if (failedKeys.length) return { failed: true, data: {}, failedKeys };
    return { failed: false, data: Object.fromEntries(keys.map((k, i) => [k, results[i].data])) as LoadedData, failedKeys: [] };
  } catch (e) {
    // 어느 것이 실패했는지 Promise.all은 알려 주지 않는다
    return { failed: true, data: {}, failedKeys: ['(알 수 없음)'] };
  }
};

/**
 * 현재 방식: 전부 끝날 때까지 기다리고 영역별로 성공·실패를 따로 본다
 * 필수 영역이 하나라도 실패하면 화면 본문은 그리지 않고(failed), 선택 영역 실패는 그 영역만 비운다
 */
export const loadSettled = async (
  calls: FakeCalls,
  required: string[],
): Promise<{ failed: boolean; data: LoadedData; failedKeys: string[]; missingOptional: string[] }> => {
  const keys = Object.keys(calls);
  const settled = await Promise.allSettled(keys.map(k => calls[k]()));
  const data: Record<string, FakeResponse['data']> = {};
  const failedKeys: string[] = [];
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value?.code === OK) data[keys[i]] = r.value.data;
    else failedKeys.push(keys[i]);
  });
  const failed = failedKeys.some(k => required.includes(k));
  return { failed, data: failed ? {} : (data as LoadedData), failedKeys, missingOptional: failedKeys.filter(k => !required.includes(k)) };
};

/**
 * "아직 등록한 공고가 없어요" 안내를 보여도 되는가
 * 원본에서 겪은 함정: 데이터가 비어 있는 이유는 셋(아직 안 불러옴 / 실패 / 정말 0건)인데, 처음엔 셋을 구분하지 않았다
 * opt.guard=false면 원본 첫 구현처럼 비어 있기만 보고 판단한다
 */
export const showsEmptyGuide = (
  { loaded, failed, jobs }: { loaded: boolean; failed: boolean; jobs?: { list?: unknown[] } },
  { guard = true }: { guard?: boolean } = {},
): boolean => {
  // list가 없으면 undefined > 0 이 false라 비어 있다고 본다
  const empty = !((jobs?.list?.length as number) > 0);
  if (!guard) return empty;
  return loaded && !failed && empty;
};

/**
 * 실패 안내 대화상자의 버튼. 원본 첫 구현은 [다시 시도] 하나뿐이라, 계속 실패하면 빠져나갈 길이 없었다
 */
export const failDialogActions = (variant: 'retryOnly' | 'retryOrLeave'): { key: string; label: string }[] =>
  variant === 'retryOnly' ? [{ key: 'retry', label: '다시 시도' }] : [{ key: 'retry', label: '다시 시도' }, { key: 'leave', label: '메인으로 이동' }];
