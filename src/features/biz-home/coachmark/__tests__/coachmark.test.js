import { describe, expect, it } from 'vitest';
import { coachmarkCookieExpires, shouldShowCoachmark } from '../coachmark.js';
import { daysAgo, NOW } from '@/features/biz-home/shared/__tests__/fixtures.js';
import { formatDate } from '@/features/biz-home/shared/text.js';

describe('코치마크', () => {
  it('K1 첫 공고 없음 → 노출', () => {
    expect(shouldShowCoachmark(null, false, NOW)).toBe(true);
  });

  it('K2 첫 공고 등록 6일 전 → 노출', () => {
    expect(shouldShowCoachmark(daysAgo(6), false, NOW)).toBe(true);
  });

  it('K2-1 첫 공고 등록 정확히 7일 전 → 노출 (1주일 초과부터 미노출)', () => {
    expect(shouldShowCoachmark(daysAgo(7), false, NOW)).toBe(true);
  });

  it('등록일을 읽을 수 없으면 미노출', () => {
    expect(shouldShowCoachmark('잘못된 날짜', false, NOW)).toBe(false);
  });

  it('K3 첫 공고 등록 8일 전 → 미노출', () => {
    expect(shouldShowCoachmark(daysAgo(8), false, NOW)).toBe(false);
  });

  it('K4 기간 안 + 다시 보지 않기 쿠키 → 미노출', () => {
    expect(shouldShowCoachmark(daysAgo(1), true, NOW)).toBe(false);
  });

  it('쿠키 만료는 보여 주는 기간이 끝난 다음 날', () => {
    expect(formatDate(coachmarkCookieExpires(daysAgo(3), NOW))).toBe('2026-10-20');
  });
});
