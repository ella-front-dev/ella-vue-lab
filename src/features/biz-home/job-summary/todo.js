// 오늘 할 일: 입금 대기, 확인 안 한 지원자, 재등록 가능 공고
import { TODO } from '@/features/biz-home/shared/config.js';
import { isIngJob } from '@/features/biz-home/shared/rules.js';
import { TARGET } from '@/features/biz-home/shared/targets.js';
import { daysBetween, isBeforeDeadline, isWithinDaysAgo } from '@/features/biz-home/shared/text.js';

/**
 * @param {import('@/features/biz-home/shared/rules.js').Job[]} jobs 내 공고 전체
 * @param {Date} now
 * @returns {{ items: { key: string, label: string, unit: string, value: number, target: string, dueDays?: number }[], empty: boolean }}
 *   dueDays: 입금 기한까지 남은 날 중 가장 짧은 것 (기한이 남은 입금 대기가 없으면 없음)
 */
export const buildTodos = (jobs, now) => {
  const deposits = jobs.filter(job => job.status === 'WAIT' && job.payStatus === 'AWAITING_DEPOSIT' && job.deposit && isBeforeDeadline(job.deposit.dueAt, now));
  const unread = jobs.filter(job => isIngJob(job, now)).reduce((total, job) => total + (job.unreadCount ?? 0), 0);
  const repostable = jobs.filter(job => job.status === 'CLOSED' && isWithinDaysAgo(job.closeDate, now, TODO.repostWithinDays)).length;

  const deposit = { key: 'deposit', label: '입금 대기 공고', unit: '건', value: deposits.length, target: TARGET.JOB_MANAGE_WAIT };
  if (deposits.length) deposit.dueDays = Math.min(...deposits.map(job => daysBetween(now, job.deposit.dueAt)));

  const items = [
    deposit,
    { key: 'unread', label: '확인 안 한 지원자', unit: '명', value: unread, target: TARGET.APPLICANT_UNREAD },
    { key: 'repost', label: '재등록 가능 공고', unit: '건', value: repostable, target: TARGET.JOB_MANAGE_ING },
  ];
  return { items, empty: items.every(item => item.value === 0) };
};
