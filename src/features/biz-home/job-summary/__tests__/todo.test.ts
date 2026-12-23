import { describe, expect, it } from 'vitest';
import type { Job } from '@/types';
import { buildTodos, type TodoItem } from '../todo';
import { daysAgo, daysLater, makeJob, NOW } from '@/features/biz-home/shared/__tests__/fixtures';

const valueOf = (items: TodoItem[], key: string) => items.find(item => item.key === key)!;
const depositJob = (dueAt: string, overrides: Partial<Job> = {}) =>
  makeJob({ status: 'WAIT', payStatus: 'AWAITING_DEPOSIT', deposit: { amount: 1000, bank: 'b', account: 'a', holder: 'h', dueAt }, ...overrides });

describe('오늘 할 일', () => {
  it('입금 대기: 기한이 남은 것만 세고, 가장 가까운 기한까지 남은 날을 dueDays로', () => {
    const jobs = [depositJob(daysLater(5)), depositJob(daysLater(2)), depositJob(daysAgo(1))];
    const deposit = valueOf(buildTodos(jobs, NOW).items, 'deposit');
    expect(deposit.value).toBe(2);
    expect(deposit.dueDays).toBe(2);
  });

  it('기한 당일은 으로 센다 (날짜만 있으면 그날 끝까지)', () => {
    expect(valueOf(buildTodos([depositJob(daysLater(0))], NOW).items, 'deposit').dueDays).toBe(0);
  });

  it('입금 대기가 없으면 dueDays가 없다', () => {
    expect(valueOf(buildTodos([], NOW).items, 'deposit')).not.toHaveProperty('dueDays');
  });

  it('확인 안 한 지원자: 진행 중 공고의 미열람 합계', () => {
    const jobs = [makeJob({ unreadCount: 3 }), makeJob({ unreadCount: 2 }), makeJob({ status: 'CLOSED', unreadCount: 9 })];
    expect(valueOf(buildTodos(jobs, NOW).items, 'unread').value).toBe(5);
  });

  it('재등록 가능: 마감한 지 기준 기간 안인 공고만', () => {
    const jobs = [makeJob({ status: 'CLOSED', closeDate: daysAgo(1) }), makeJob({ status: 'CLOSED', closeDate: daysAgo(31) }), makeJob()];
    expect(valueOf(buildTodos(jobs, NOW).items, 'repost').value).toBe(1);
  });

  it('모두 0이면 empty', () => {
    expect(buildTodos([makeJob()], NOW).empty).toBe(true);
    expect(buildTodos([makeJob({ unreadCount: 1 })], NOW).empty).toBe(false);
  });
});
