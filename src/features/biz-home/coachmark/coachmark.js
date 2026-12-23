// 코치마크 (명세 §9). 처음 로그인한 뒤부터 첫 공고 등록 후 1주일까지 보여 준다
import { COACHMARK } from '@/features/biz-home/shared/config.js';
import { addDays, daysBetween } from '@/features/biz-home/shared/text.js';

/**
 * @param {Date|string|null} firstJobRegisteredAt 첫 공고 등록 일시 (없으면 null)
 * @param {boolean} dontShowCookie "다시 보지 않기" 쿠키가 있는지
 * @param {Date} now
 * @returns {boolean}
 */
export const shouldShowCoachmark = (firstJobRegisteredAt, dontShowCookie, now) => {
  if (dontShowCookie) return false;
  if (!firstJobRegisteredAt) return true;
  // 등록일을 읽을 수 없으면 보여 주지 않는다
  const passed = daysBetween(firstJobRegisteredAt, now);
  return passed !== null && passed <= COACHMARK.showDaysAfterFirstJob;
};

/**
 * "다시 보지 않기" 쿠키 만료일: 보여 주는 기간이 끝나는 날 (⚠️ 가정)
 * 첫 공고가 아직 없으면 끝나는 날을 알 수 없어 기준 기간만큼 둔다
 * @param {Date|string|null} firstJobRegisteredAt
 * @param {Date} now
 * @returns {Date}
 */
export const coachmarkCookieExpires = (firstJobRegisteredAt, now) =>
  firstJobRegisteredAt
    ? addDays(firstJobRegisteredAt, COACHMARK.showDaysAfterFirstJob + 1)
    : addDays(now, COACHMARK.cookieDaysWithoutJob);

// 저장소: "다시 보지 않기"는 쿠키, 그냥 닫기는 이번 로그인 동안만 (sessionStorage)
const COOKIE = 'biz_coachmark_off';
const CLOSED = 'biz_coachmark_closed';

export const hasDontShowCookie = () => document.cookie.split('; ').some(c => c.startsWith(`${COOKIE}=`));

export const saveDontShowCookie = expires => {
  document.cookie = `${COOKIE}=1; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
};

export const isCoachmarkClosed = () => {
  try {
    return sessionStorage.getItem(CLOSED) === '1';
  } catch {
    return false;
  }
};

export const markCoachmarkClosed = () => {
  try {
    sessionStorage.setItem(CLOSED, '1');
  } catch {
    // 저장할 수 없으면 이번 방문에서만 닫힌다
  }
};

// 로그인할 때 부른다: 다음 홈 접속에서 정책대로 다시 보여 준다
export const resetCoachmarkClosed = () => {
  try {
    sessionStorage.removeItem(CLOSED);
  } catch {
    // 무시
  }
};
