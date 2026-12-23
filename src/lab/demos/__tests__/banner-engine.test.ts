import { describe, expect, it } from 'vitest';
import {
  EMPTY_TEXT, LIMIT, buildCertBanner, buildCurrent, buildGuestLegacy, buildOriginal, layoutOf, listEligible, toPlainString, truncate,
} from '../banner-engine';

const base = (over = {}) => ({
  companyName: '연습상사',
  cert: { status: 'NOT_TARGET' },
  conds: {},
  promo: { name: '이벤트', desc: '할인' },
  ...over,
});

describe('글자 수 줄임', () => {
  it('넘치면 자르고 …을 붙인다', () => {
    expect(truncate('가나다라', 3)).toBe('가나다…');
    expect(truncate('가나다', 3)).toBe('가나다');
    expect(truncate(undefined, 3)).toBe('');
  });
});

describe('인증 상태 배너', () => {
  it('확인 대기면 버튼 비활성, 완료면 버튼 없음', () => {
    expect(buildCertBanner('PENDING')!.button!.disabled).toBe(true);
    expect(buildCertBanner('APPROVED')!.button).toBeUndefined();
  });

  it('대상 아님이나 값이 없으면 배너 없음', () => {
    expect(buildCertBanner('NOT_TARGET')).toBeNull();
    expect(buildCertBanner(undefined)).toBeNull();
  });

  it('거절 사유가 길 때만 전체 사유를 준다', () => {
    const long = '가'.repeat(LIMIT.reason + 1);
    expect(buildCertBanner('REJECTED', long)!.descFull).toBe(long);
    expect(buildCertBanner('REJECTED', '짧음')!.descFull).toBeUndefined();
  });
});

describe('원본 방식 (서버 목록)', () => {
  it('인증 상태를 맨 앞에 두고 서버 순서대로, 중복·모르는 종류는 버린다', () => {
    const ctx = base({ cert: { status: 'PENDING' } });
    const keys = buildOriginal(ctx, ['coupon', 'payment', 'coupon', 'unknown', 'cert']).map(b => b.key);
    expect(keys).toEqual(['cert', 'coupon', 'payment']);
  });
});

describe('현재 방식 (화면이 고름)', () => {
  it('인증 상태가 대상이면 무작위와 상관없이 인증 상태', () => {
    const ctx = base({ cert: { status: 'REJECTED' }, conds: { coupon: true } });
    expect(buildCurrent(ctx, () => 0.99).map(b => b.key)).toEqual(['cert']);
  });

  it('아니면 대상 중 하나를 random으로 고른다', () => {
    const ctx = base({ conds: { promotion: true, coupon: true } });
    expect(listEligible(ctx)).toEqual(['promotion', 'coupon']);
    expect(buildCurrent(ctx, () => 0)[0].key).toBe('promotion');
    expect(buildCurrent(ctx, () => 0.99)[0].key).toBe('coupon');
  });

  it('대상이 없으면 0장', () => {
    expect(buildCurrent(base(), () => 0)).toEqual([]);
  });
});

describe('장수에 따른 그리기', () => {
  it('0장 빈 문구, 1장 고정, 2장 이상 롤링', () => {
    expect(layoutOf([])).toEqual({ mode: 'empty', text: EMPTY_TEXT });
    expect(layoutOf([{}]).mode).toBe('single');
    expect(layoutOf([{}, {}]).mode).toBe('rolling');
  });
});

describe('로그인 전 예전 방식', () => {
  it('문자열로 이어 붙이면 강조가 사라진다', () => {
    expect(toPlainString(['인증이 ', { em: '거절' }, '되었어요'])).toBe('인증이 거절되었어요');
    expect(buildGuestLegacy(base({ conds: { promotion: true } }))[0].text).toBe('이벤트 할인');
    expect(buildGuestLegacy(base())).toEqual([]);
  });
});
