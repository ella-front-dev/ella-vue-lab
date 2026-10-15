import { describe, expect, it } from 'vitest';
import { daysBetween, formatWon, isBeforeDeadline, toDate, truncate } from '../text.js';
import { NOW } from './fixtures.js';

describe('글자·날짜 도구', () => {
  it('최대 글자 수까지는 그대로, 넘으면 말줄임', () => {
    expect(truncate('가'.repeat(20), 20)).toBe('가'.repeat(20));
    expect(truncate('가'.repeat(21), 20)).toBe(`${'가'.repeat(20)}…`);
    expect(truncate(null, 20)).toBe('');
  });

  it('금액은 천 단위 콤마 + 원', () => {
    expect(formatWon(50000)).toBe('50,000원');
    expect(formatWon(0)).toBe('0원');
  });

  it('시간대 표시가 있는 값은 그 시간대로 읽는다', () => {
    expect(toDate('2026-10-15T01:00:00Z').getTime()).toBe(Date.UTC(2026, 9, 15, 1, 0, 0));
    expect(toDate('2026-10-15T10:00:00+09:00').getTime()).toBe(Date.UTC(2026, 9, 15, 1, 0, 0));
  });

  it('시간대 표시가 없으면 브라우저 기준 시각', () => {
    expect(toDate('2026-10-15 10:00')).toEqual(NOW);
    expect(toDate('2026-10-15T10:00:00')).toEqual(NOW);
  });

  it('읽을 수 없는 날짜는 null, 날짜 차이도 null', () => {
    expect(toDate('잘못된 날짜')).toBeNull();
    expect(daysBetween(undefined, NOW)).toBeNull();
  });

  it('날짜 차이는 시각을 무시한다', () => {
    expect(daysBetween('2026-10-14 23:59', NOW)).toBe(1);
    expect(daysBetween(NOW, '2026-10-15 00:00')).toBe(0);
  });

  it('입금 기한: 시각이 있으면 시각까지, 없으면 그날 끝까지, 없으면 false', () => {
    expect(isBeforeDeadline('2026-10-15 09:59', NOW)).toBe(false);
    expect(isBeforeDeadline('2026-10-15 10:00', NOW)).toBe(true);
    expect(isBeforeDeadline('2026-10-15', NOW)).toBe(true);
    expect(isBeforeDeadline(undefined, NOW)).toBe(false);
  });
});
