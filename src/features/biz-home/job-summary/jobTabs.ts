// 일자리 리스트: 진행 중 / 대기 중 탭 (명세 §6)
import { JOB_TABS, TEXT_LIMIT } from '@/features/biz-home/shared/config';
import { MSG, PRODUCT_LINE, TAB_LABEL, WAIT_BUTTON } from '@/features/biz-home/shared/messages';
import { TARGET, type Target } from '@/features/biz-home/shared/targets';
import { formatDate, timeOf, truncate } from '@/features/biz-home/shared/text';
import type { Job } from '@/types';

export type WaitCase = 'RESERVED' | 'FREE_BEFORE_REVIEW' | 'FREE_AFTER_REVIEW' | 'AWAITING_DEPOSIT' | 'UNKNOWN';

// 대기 공고 버튼. action은 화면이 할 일
export type WaitButton =
  | { label: string; action: 'PUBLISH_NOW'; confirm: string }
  | { label: string; action: 'NAVIGATE'; target: Target }
  | { label: string; action: 'ALERT'; message: string };

export interface JobTabBaseItem {
  jobId: number;
  title: string;
  productLine: string;
  no: number;
  period: string;
}

export interface IngJobItem extends JobTabBaseItem {
  viewCount: number;
  applicantCount: number;
  unreadCount: number;
}

export interface WaitJobItem extends JobTabBaseItem {
  waitCase: WaitCase;
  button?: WaitButton;
  /** 입금 안내 줄 */
  deposit?: string[];
}

export interface JobTab<T> {
  label: string;
  count: number;
  items: T[];
  registGuide: { text: string; target: Target } | null;
  moreTarget: Target;
}

/**
 * 대기 중 공고의 경우
 * UNKNOWN: 아래 4가지가 아님 (⚠️ 대기 중 상태가 더 있는지 미정) → 버튼 없이 보여 준다
 */
export const getWaitCase = (job: Job): WaitCase => {
  if (job.payStatus === 'AWAITING_DEPOSIT') return 'AWAITING_DEPOSIT';
  if (job.payStatus === 'PAID' && job.reserved) return 'RESERVED';
  if (job.productType === 'FREE' && job.reviewStatus === 'BEFORE') return 'FREE_BEFORE_REVIEW';
  if (job.productType === 'FREE' && job.reviewStatus === 'AFTER') return 'FREE_AFTER_REVIEW';
  return 'UNKNOWN';
};

const productLine = (job: Job): string => {
  if (job.productType === 'PAID') return PRODUCT_LINE.PAID(job.productName ?? '', formatDate(job.paidEndDate));
  return PRODUCT_LINE[job.productType] ?? '';
};

const baseItem = (job: Job): JobTabBaseItem => ({
  jobId: job.jobId,
  title: truncate(job.title, TEXT_LIMIT.jobTitle),
  productLine: productLine(job),
  no: job.jobId,
  period: `${formatDate(job.startDate)} ~ ${formatDate(job.closeDate)}`,
});

const ingItem = (job: Job): IngJobItem => ({
  ...baseItem(job),
  viewCount: job.viewCount,
  applicantCount: job.applicantCount,
  unreadCount: job.unreadCount,
});

// 경우별 버튼·안내. action은 화면이 할 일
const waitItem = (job: Job): WaitJobItem => {
  const waitCase = getWaitCase(job);
  const item: WaitJobItem = { ...baseItem(job), waitCase };
  if (waitCase === 'RESERVED') {
    item.button = { label: WAIT_BUTTON.RESERVED, action: 'PUBLISH_NOW', confirm: MSG.reservedPublishConfirm(formatDate(job.reservedDate)) };
  } else if (waitCase === 'FREE_BEFORE_REVIEW') {
    item.button = { label: WAIT_BUTTON.FREE_BEFORE_REVIEW, action: 'NAVIGATE', target: TARGET.JOB_EDIT_PAYMENT };
  } else if (waitCase === 'FREE_AFTER_REVIEW') {
    item.button = { label: WAIT_BUTTON.FREE_AFTER_REVIEW, action: 'ALERT', message: MSG.waitingPublish };
  } else if (waitCase === 'AWAITING_DEPOSIT' && job.deposit) {
    item.deposit = [MSG.deposit.title, MSG.deposit.amount(job.deposit.amount), MSG.deposit.account(job.deposit)];
  }
  return item;
};

const buildTab = <T>(
  jobs: Job[],
  dateKey: 'postedAt' | 'createdAt',
  label: (count: number) => string,
  toItem: (job: Job) => T,
  moreTarget: Target,
): JobTab<T> => {
  const items = [...jobs]
    .sort((a, b) => timeOf(b[dateKey]) - timeOf(a[dateKey]) || b.jobId - a.jobId)
    .slice(0, JOB_TABS.maxItems)
    .map(toItem);
  return {
    label: label(jobs.length),
    count: jobs.length,
    items,
    // 칸이 남으면 등록 유도 영역을 보여 준다
    registGuide: items.length < JOB_TABS.maxItems ? { text: MSG.registGuide, target: TARGET.JOB_REGIST } : null,
    moreTarget,
  };
};

/**
 * @param ingJobs 진행 중 공고 전체
 * @param waitJobs 대기 중 공고 전체
 */
export const buildJobTabs = (ingJobs: Job[], waitJobs: Job[]): { ing: JobTab<IngJobItem>; wait: JobTab<WaitJobItem> } => ({
  ing: buildTab(ingJobs, 'postedAt', TAB_LABEL.ing, ingItem, TARGET.JOB_MANAGE_ING),
  wait: buildTab(waitJobs, 'createdAt', TAB_LABEL.wait, waitItem, TARGET.JOB_MANAGE_WAIT),
});
