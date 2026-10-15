// 코치마크 (명세 §9). 처음 로그인한 뒤부터 첫 공고 등록 후 1주일까지 보여 준다
import { COACHMARK } from './config.js';
import { addDays, daysBetween } from './text.js';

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
