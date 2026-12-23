// 최근 진행한 일자리 (명세 §5)
import { RECENT_JOB } from '@/features/biz-home/shared/config';
import { RECENT_JOB_MSG } from '@/features/biz-home/shared/messages';
import { TARGET, type Target } from '@/features/biz-home/shared/targets';
import { formatDate, isWithinDaysAgo, timeOf, type DateInput } from '@/features/biz-home/shared/text';
import type { Draft, Job } from '@/types';

// 임시저장 공고(Draft) 타입은 src/types에 있다

export interface RecentJobModel {
  case: 'RECENT' | 'NO_RECENT' | 'NONE';
  job?: { id: number; title: string; no: number; period: string; isDraft: boolean };
  /** 후보가 없을 때 안내 문구 */
  message?: string;
  button: { label: string; target: Target };
}

const REGIST_BUTTON = { label: RECENT_JOB_MSG.regist, target: TARGET.JOB_REGIST };

const within = (value: DateInput, now: Date) => isWithinDaysAgo(value, now, RECENT_JOB.withinDays);

/**
 * 후보: 기준 기간 안에 게재한 공고 + 저장한 임시저장 공고
 * 기준 일시가 늦은 것, 같으면 번호가 큰 것을 고른다
 * @param jobs 내 공고 전체
 */
export const selectRecentJob = (jobs: Job[], drafts: Draft[], now: Date): RecentJobModel => {
  const candidates = [
    ...jobs
      .filter(job => job.postedAt && within(job.postedAt, now))
      .map(job => ({
        at: timeOf(job.postedAt),
        no: job.jobId,
        job: { id: job.jobId, title: job.title, no: job.jobId, period: `${formatDate(job.startDate)} ~ ${formatDate(job.closeDate)}`, isDraft: false },
      })),
    ...drafts
      .filter(draft => within(draft.savedAt, now))
      .map(draft => ({
        at: timeOf(draft.savedAt),
        no: draft.draftId,
        job: { id: draft.draftId, title: draft.title, no: draft.draftId, period: '', isDraft: true },
      })),
  ];

  if (!candidates.length) {
    const result = jobs.length ? ('NO_RECENT' as const) : ('NONE' as const);
    return { case: result, message: RECENT_JOB_MSG[result], button: REGIST_BUTTON };
  }

  candidates.sort((a, b) => b.at - a.at || b.no - a.no);
  const { job } = candidates[0];
  const button = job.isDraft
    ? { label: RECENT_JOB_MSG.continueDraft, target: TARGET.JOB_DRAFT }
    : { label: RECENT_JOB_MSG.repost, target: TARGET.JOB_REPOST };
  return { case: 'RECENT', job, button };
};
