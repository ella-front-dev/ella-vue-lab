import { describe, expect, it } from 'vitest';
import { buildJobTabs, getWaitCase, type WaitButton } from '../jobTabs';
import { daysAgo, daysLater, makeJob } from '@/features/biz-home/shared/__tests__/fixtures';

const deposit = { amount: 50000, bank: '샘플은행', account: '000-0000-0000', holder: '샘플 기업', dueAt: daysLater(3) };

describe('대기 중 공고', () => {
  it('W1 결제 완료 + 예약 → RESERVED, 즉시 게재 확인 문구', () => {
    const job = makeJob({ status: 'WAIT', productType: 'PAID', payStatus: 'PAID', reserved: true, reservedDate: '2026-10-20' });
    expect(getWaitCase(job)).toBe('RESERVED');
    const item = buildJobTabs([], [job]).wait.items[0];
    expect(item.button!.action).toBe('PUBLISH_NOW');
    expect((item.button as Extract<WaitButton, { action: 'PUBLISH_NOW' }>).confirm).toBe('2026-10-20에 게재하기로 예약해 둔 일자리예요. 지금 바로 게재할까요?');
  });

  it('W2 무료 + 검수 전 → FREE_BEFORE_REVIEW', () => {
    expect(getWaitCase(makeJob({ status: 'WAIT', productType: 'FREE', reviewStatus: 'BEFORE' }))).toBe('FREE_BEFORE_REVIEW');
  });

  it('W3 무료 + 검수 후 → FREE_AFTER_REVIEW, 누르면 알림', () => {
    const job = makeJob({ status: 'WAIT', productType: 'FREE', reviewStatus: 'AFTER' });
    expect(getWaitCase(job)).toBe('FREE_AFTER_REVIEW');
    expect(buildJobTabs([], [job]).wait.items[0].button!.action).toBe('ALERT');
  });

  it('W4 입금 대기 → AWAITING_DEPOSIT, 입금 정보 포함, 버튼 없음', () => {
    const job = makeJob({ status: 'WAIT', productType: 'PAID', payStatus: 'AWAITING_DEPOSIT', deposit });
    expect(getWaitCase(job)).toBe('AWAITING_DEPOSIT');
    const item = buildJobTabs([], [job]).wait.items[0];
    expect(item.deposit).toEqual(['입금 안내', '입금할 금액: 50,000원', '샘플은행 000-0000-0000 · 받는 분 샘플 기업']);
    expect(item.button).toBeUndefined();
  });

  it('W5 대기 중 1건 → 등록 유도 영역 노출', () => {
    const tab = buildJobTabs([], [makeJob({ status: 'WAIT' })]).wait;
    expect(tab.registGuide!.text).toBe('+ 새 일자리를 올리고 함께할 사람을 찾아보세요');
  });
});

describe('일자리 탭', () => {
  it('진행 중은 최근 게재순 4건, 탭에 전체 건수', () => {
    const jobs = [1, 2, 3, 4, 5, 6].map(i => makeJob({ jobId: i, postedAt: daysAgo(10 - i) }));
    const tab = buildJobTabs(jobs, []).ing;
    expect(tab.label).toBe('진행 중 (6)');
    expect(tab.items.map(item => item.jobId)).toEqual([6, 5, 4, 3]);
    expect(tab.registGuide).toBeNull();
  });

  it('대기 중은 최근 등록순', () => {
    const jobs = [makeJob({ jobId: 2, createdAt: daysAgo(5) }), makeJob({ jobId: 1, createdAt: daysAgo(1) })];
    expect(buildJobTabs([], jobs).wait.items.map(item => item.jobId)).toEqual([1, 2]);
  });

  it('상품 줄: 유료 / 무료 / 브랜드, 제목 50자 말줄임', () => {
    const jobs = [
      makeJob({ jobId: 3, postedAt: daysAgo(1), productType: 'PAID', productName: '상단 노출', paidEndDate: '2026-11-01', title: '가'.repeat(51) }),
      makeJob({ jobId: 2, postedAt: daysAgo(2), productType: 'FREE' }),
      makeJob({ jobId: 1, postedAt: daysAgo(3), productType: 'BRAND' }),
    ];
    const items = buildJobTabs(jobs, []).ing.items;
    expect(items.map(item => item.productLine)).toEqual(['상단 노출 (~ 2026-11-01)', '무료', '브랜드']);
    expect(items[0].title).toBe(`${'가'.repeat(50)}…`);
  });
});
