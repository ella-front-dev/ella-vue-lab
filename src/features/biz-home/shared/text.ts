// 기업 홈 로직이 함께 쓰는 글자·숫자·날짜 도구. 화면과 상관없는 순수 함수만 둔다

const DAY_MS = 24 * 60 * 60 * 1000;
// 날짜로 읽을 수 있는 값. 시간대 표시가 없는 문자열은 브라우저 기준 시각으로 읽는다
export type DateInput = Date | string | number | null | undefined;

const pad = (n: number) => `${n}`.padStart(2, '0');

// 최대 글자 수를 넘으면 잘라서 말줄임(…)을 붙인다. 이모지처럼 두 칸짜리 글자도 한 글자로 센다
export const truncate = (text: string | number | null | undefined, max: number): string => {
  if (text == null) return '';
  const chars = Array.from(`${text}`);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : chars.join('');
};

// 50000 → '50,000원'
export const formatWon = (amount: number | null | undefined): string => `${Number(amount ?? 0).toLocaleString('ko-KR')}원`;

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const WITH_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i;

export const isDateOnly = (value: unknown): value is string => typeof value === 'string' && DATE_ONLY.test(value.trim());

/*
 * 'YYYY-MM-DD', 'YYYY-MM-DD HH:mm(:ss)', 'YYYY-MM-DDTHH:mm(:ss)', Date를 Date로 바꾼다
 * 시간대 표시가 없는 값은 모두 브라우저 기준 시각으로 읽는다 (날짜만 있으면 그날 0시)
 * 시간대 표시가 있으면('...Z', '...+09:00') 그 시간대로 읽는다. 읽을 수 없으면 null
 */
export const toDate = (value: DateInput): Date | null => {
  if (value == null || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  const text = `${value}`.trim();
  if (WITH_ZONE.test(text)) {
    const zoned = new Date(text);
    return Number.isNaN(zoned.getTime()) ? null : zoned;
  }
  const [datePart, timePart = '0:0:0'] = text.split(/[ T]/);
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh = 0, mm = 0, ss = 0] = timePart.split(':').map(Number);
  const date = new Date(y, m - 1, d, hh, mm, ss);
  return Number.isNaN(date.getTime()) ? null : date;
};

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

// from에서 to까지 며칠인지 (시각은 무시하고 날짜만 비교). to가 앞이면 음수
export const daysBetween = (from: DateInput, to: DateInput): number | null => {
  const a = toDate(from);
  const b = toDate(to);
  if (!a || !b) return null;
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);
};

// 날짜를 읽을 수 없으면 null
export const addDays = (value: DateInput, days: number): Date | null => {
  const date = toDate(value);
  if (!date) return null;
  date.setDate(date.getDate() + days);
  return date;
};

// 기한(deadline)이 지나지 않았는지. 날짜만 있으면 그날 끝까지를 기한으로 본다. 읽을 수 없으면 false
export const isBeforeDeadline = (deadline: DateInput, now: Date): boolean => {
  if (isDateOnly(deadline)) return (daysBetween(now, deadline) ?? -1) >= 0;
  const date = toDate(deadline);
  return date ? date >= now : false;
};

// from이 now로부터 며칠 전인지가 0 이상 days 이하인지 (미래·읽을 수 없는 날짜는 false)
export const isWithinDaysAgo = (from: DateInput, now: DateInput, days: number): boolean => {
  const passed = daysBetween(from, now);
  return passed !== null && passed >= 0 && passed <= days;
};

// 오늘이 start~end 안인지 (날짜 단위, 양 끝 포함). 날짜를 읽을 수 없으면 false
export const isTodayBetween = (start: DateInput, end: DateInput, now: DateInput): boolean => {
  const fromStart = daysBetween(start, now);
  const toEnd = daysBetween(now, end);
  return fromStart !== null && toEnd !== null && fromStart >= 0 && toEnd >= 0;
};

// Date·문자열 → 'YYYY-MM-DD'
export const formatDate = (value: DateInput): string => {
  const date = toDate(value);
  return date ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : '';
};

// 시각까지 비교할 때 쓰는 숫자 값. 날짜가 없으면 가장 오래된 값으로 본다
export const timeOf = (value: DateInput): number => toDate(value)?.getTime() ?? -Infinity;

// 0 이상 1 미만의 random 값으로 배열에서 하나를 고른다
export const pickOne = <T>(list: readonly T[], random: () => number): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))];
