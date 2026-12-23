import { describe, expect, it } from 'vitest';
import { buildSummary, type SummaryItem } from '../summary';
import { daysAgo, daysLater, makeJob, makePass, NOW } from '@/features/biz-home/shared/__tests__/fixtures';

const valueOf = (list: SummaryItem[], key: string) => list.find(item => item.key === key)!.value;

describe('현황·보유 상품 집계', () => {
  it('진행 중 공고만 세고, 지원자·미열람은 진행 중 공고의 합계', () => {
    const jobs = [
      makeJob({ applicantCount: 5, unreadCount: 2 }),
      makeJob({ applicantCount: 3, unreadCount: 1 }),
      makeJob({ status: 'WAIT', applicantCount: 9 }),
      makeJob({ status: 'OPEN', closeDate: daysAgo(1), applicantCount: 9 }), // 게재 기간 지남
      makeJob({ status: 'OPEN', startDate: undefined, closeDate: undefined, applicantCount: 9 }), // 기간 없음
    ];
    const { stats } = buildSummary({ jobs, passes: [], coupons: [] }, NOW);
    expect(valueOf(stats, 'ingJob')).toBe(2);
    expect(valueOf(stats, 'applicant')).toBe(8);
    expect(valueOf(stats, 'unread')).toBe(3);
  });

  it('보유 상품: 사용 중 이용권의 남은 건수 합계, 사용 가능 쿠폰 수', () => {
    const passes = [
      makePass({ remain: 3 }),
      makePass({ remain: 2 }),
      makePass({ status: 'EXPIRED', remain: 5 }),
      makePass({ startDate: daysLater(1), remain: 7 }), // 아직 시작 전
      makePass({ endDate: undefined, remain: 4 }), // 기간 없음
      makePass({ kind: 'RESUME_PASS', remain: 10 }),
    ];
    const coupons = [{ usable: true }, { usable: true }, { usable: false }];
    const { products } = buildSummary({ jobs: [], passes, coupons }, NOW);
    expect(valueOf(products, 'jobPass')).toBe(5);
    expect(valueOf(products, 'resumePass')).toBe(10);
    expect(valueOf(products, 'coupon')).toBe(2);
  });
});
