import { describe, expect, it } from 'vitest';
import { listBanners, listEligibleBanners, selectBanner } from '../banner';
import { daysAgo, daysLater, fixedRandom, makeContext, makeJob, makePass, NOW } from '@/features/biz-home/shared/__tests__/fixtures';

describe('배너 노출 엔진', () => {
  it('B1 영업허가증 등록 요청 + 쿠폰 보유 → 영업허가증 배너', () => {
    const ctx = makeContext({
      license: { status: 'REQUESTED' },
      coupons: [{ name: '할인 쿠폰', usable: true, isFirstPurchase: false }],
    });
    expect(listEligibleBanners(ctx, NOW)).toEqual(['license', 'coupon']);
    expect(selectBanner(ctx, NOW, fixedRandom(0.99))!.key).toBe('license');
  });

  it('B2 영업허가증 대상 아님 + 다른 조건 없음 → null', () => {
    const ctx = makeContext({ license: { status: 'NOT_TARGET' } });
    expect(selectBanner(ctx, NOW, fixedRandom(0))).toBeNull();
  });

  it('B3 결제 대기 2건 중 최근 건은 입금 기한 지남 → 기한 남은 건', () => {
    const ctx = makeContext({
      pendingPayments: [
        { registeredAt: daysAgo(1), dueAt: `${daysAgo(1)} 23:59`, amount: 30000 },
        { registeredAt: daysAgo(3), dueAt: `${daysLater(2)} 23:59`, amount: 50000 },
      ],
    });
    const banner = selectBanner(ctx, NOW, fixedRandom(0))!;
    expect(banner.key).toBe('deposit');
    expect(banner.desc).toContain('50,000원');
    expect(banner.button!.newWindow).toBe(true);
  });

  it('B3-1 기한 남은 결제 대기가 여러 건 → 가장 최근 등록', () => {
    const ctx = makeContext({
      pendingPayments: [
        { registeredAt: daysAgo(3), dueAt: `${daysLater(2)} 23:59`, amount: 50000 },
        { registeredAt: daysAgo(1), dueAt: `${daysLater(4)} 23:59`, amount: 70000 },
      ],
    });
    expect(selectBanner(ctx, NOW, fixedRandom(0))!.desc).toContain('70,000원');
  });

  it('B3-2 입금 기한이 날짜만 있으면 그날 끝까지 대상', () => {
    const today = [{ registeredAt: daysAgo(1), dueAt: daysAgo(0), amount: 10000 }];
    const yesterday = [{ registeredAt: daysAgo(2), dueAt: daysAgo(1), amount: 10000 }];
    expect(listEligibleBanners(makeContext({ pendingPayments: today }), NOW)).toContain('deposit');
    expect(listEligibleBanners(makeContext({ pendingPayments: yesterday }), NOW)).not.toContain('deposit');
  });

  it('B7-2 등록일이 없는 진행 중 공고는 최근 공고로 보지 않는다', () => {
    const ctx = makeContext({ jobs: [makeJob({ createdAt: undefined })] });
    expect(listEligibleBanners(ctx, NOW)).toContain('reRegister');
  });

  it('B4 쿠폰이 첫 구매 지원 쿠폰뿐 → 쿠폰 배너 제외', () => {
    const ctx = makeContext({ coupons: [{ name: '첫 구매 쿠폰', usable: true, isFirstPurchase: true }] });
    expect(listEligibleBanners(ctx, NOW)).not.toContain('coupon');
  });

  it.each([
    [15, true],
    [0, false],
    [16, false],
  ])('B5 정액권 종료 %i일 전 → 대상 %s', (days, expected) => {
    const ctx = makeContext({ passes: [makePass({ endDate: daysLater(days) })] });
    expect(listEligibleBanners(ctx, NOW).includes('passExpiring')).toBe(expected);
  });

  it('B5-1 종료 1일 전도 대상', () => {
    const ctx = makeContext({ passes: [makePass({ endDate: daysLater(1) })] });
    expect(listEligibleBanners(ctx, NOW)).toContain('passExpiring');
  });

  it('B6 정액권 남은 건수 0, 종료 3일 전 → 제외', () => {
    const ctx = makeContext({ passes: [makePass({ endDate: daysLater(3), remain: 0 })] });
    expect(listEligibleBanners(ctx, NOW)).not.toContain('passExpiring');
  });

  it('B6-1 이력서 열람권은 따로 판단한다', () => {
    const ctx = makeContext({ passes: [makePass({ kind: 'RESUME_PASS', endDate: daysLater(3) })] });
    expect(listEligibleBanners(ctx, NOW)).toEqual(['resumePassExpiring']);
  });

  it('B7 공고 이력 있음 + 31일 전 등록한 진행 중 공고만 → 재등록 배너 대상', () => {
    const ctx = makeContext({ jobs: [makeJob({ createdAt: daysAgo(31) })] });
    expect(listEligibleBanners(ctx, NOW)).toContain('reRegister');
  });

  it('B7-1 30일 안에 등록한 진행 중 공고가 있으면 제외', () => {
    const ctx = makeContext({ jobs: [makeJob({ createdAt: daysAgo(30) })] });
    expect(listEligibleBanners(ctx, NOW)).not.toContain('reRegister');
  });

  it('B8 공고 이력 없음 → 재등록 배너 제외', () => {
    const ctx = makeContext({ jobs: [] });
    expect(listEligibleBanners(ctx, NOW)).not.toContain('reRegister');
  });

  it('B9 대상 3종 + random 0.99 → 마지막 배너', () => {
    const ctx = makeContext({
      promotions: [{ name: '정액권 혜택', desc: '게재 기간 2배', productIds: ['P1'] }],
      coupons: [{ name: '할인 쿠폰', usable: true, isFirstPurchase: false }],
      unreadApplicants: 2,
    });
    expect(listEligibleBanners(ctx, NOW)).toEqual(['promotion', 'coupon', 'unreadApplicant']);
    expect(selectBanner(ctx, NOW, fixedRandom(0.99))!.key).toBe('unreadApplicant');
  });

  it('프로모션 배너는 이름·설명 30자 말줄임, 적용 상품 중 맨 위로 이동', () => {
    const ctx = makeContext({
      promotions: [{ name: '가'.repeat(31), desc: '나'.repeat(30), productIds: ['P1', 'P2'] }],
    });
    const banner = selectBanner(ctx, NOW, fixedRandom(0))!;
    expect(banner.title).toBe(`${'가'.repeat(30)}…`);
    expect(banner.desc).toBe('나'.repeat(30));
    expect(banner.button!.focus).toBe('P1');
  });
});

describe('롤링 배너 목록 (listBanners)', () => {
  it('영업허가증 배너는 맨 앞, 나머지는 BANNERS 순서로 모두', () => {
    const ctx = makeContext({
      license: { status: 'REQUESTED' },
      coupons: [{ name: '할인 쿠폰', usable: true, isFirstPurchase: false }],
      unreadApplicants: 2,
    });
    expect(listBanners(ctx, NOW, fixedRandom(0)).map(b => b.key)).toEqual(['license', 'coupon', 'unreadApplicant']);
  });

  it('대상이 없으면 빈 배열', () => {
    expect(listBanners(makeContext({ license: { status: 'NOT_TARGET' } }), NOW, fixedRandom(0))).toEqual([]);
  });
});
