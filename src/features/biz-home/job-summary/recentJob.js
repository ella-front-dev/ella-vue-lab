// 최근 진행한 일자리 (명세 §5)
import { RECENT_JOB } from '@/features/biz-home/shared/config.js';
import { RECENT_JOB_MSG } from '@/features/biz-home/shared/messages.js';
import { TARGET } from '@/features/biz-home/shared/targets.js';
import { formatDate, isWithinDaysAgo, timeOf } from '@/features/biz-home/shared/text.js';

/**
 * @typedef {Object} Draft 임시저장 공고
 * @property {number} draftId
 * @property {string} title
 * @property {string} savedAt 저장 일시
 */

/**
 * @typedef {Object} RecentJobModel
 * @property {'RECENT'|'NO_RECENT'|'NONE'} case
 * @property {{ id: number, title: string, no: number, period: string, isDraft: boolean }} [job]
 * @property {string} [message] 후보가 없을 때 안내 문구
 * @property {{ label: string, target: string }} button
 */

const REGIST_BUTTON = { label: RECENT_JOB_MSG.regist, target: TARGET.JOB_REGIST };

const within = (value, now) => isWithinDaysAgo(value, now, RECENT_JOB.withinDays);

/**
 * 후보: 기준 기간 안에 게재한 공고 + 저장한 임시저장 공고
 * 기준 일시가 늦은 것, 같으면 번호가 큰 것을 고른다
 * @param {import('@/features/biz-home/shared/rules.js').Job[]} jobs 내 공고 전체
 * @param {Draft[]} drafts
 * @param {Date} now
 * @returns {RecentJobModel}
 */
export const selectRecentJob = (jobs, drafts, now) => {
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
    const result = jobs.length ? 'NO_RECENT' : 'NONE';
    return { case: result, message: RECENT_JOB_MSG[result], button: REGIST_BUTTON };
  }

  candidates.sort((a, b) => b.at - a.at || b.no - a.no);
  const { job } = candidates[0];
  const button = job.isDraft
    ? { label: RECENT_JOB_MSG.continueDraft, target: TARGET.JOB_DRAFT }
    : { label: RECENT_JOB_MSG.repost, target: TARGET.JOB_REPOST };
  return { case: 'RECENT', job, button };
};
