import { describe, expect, it } from 'vitest';
import { selectRecentJob } from '../recentJob.js';
import { daysAgo, makeJob, NOW } from '@/features/biz-home/shared/__tests__/fixtures.js';

describe('최근 진행한 일자리', () => {
  it('R1 89일 전 게재 1건 → RECENT', () => {
    const result = selectRecentJob([makeJob({ postedAt: daysAgo(89) })], [], NOW);
    expect(result.case).toBe('RECENT');
    expect(result.job.isDraft).toBe(false);
  });

  it('R1-1 정확히 90일 전 게재 → RECENT (90일 이내에 포함)', () => {
    expect(selectRecentJob([makeJob({ postedAt: daysAgo(90) })], [], NOW).case).toBe('RECENT');
  });

  it('R2 91일 전 게재만 있음 → NO_RECENT', () => {
    expect(selectRecentJob([makeJob({ postedAt: daysAgo(91) })], [], NOW).case).toBe('NO_RECENT');
  });

  it('R3 공고 0건 → NONE', () => {
    expect(selectRecentJob([], [], NOW).case).toBe('NONE');
  });

  it('R4 같은 일시에 게재한 101, 105 → 105', () => {
    const postedAt = `${daysAgo(3)} 09:00`;
    const jobs = [makeJob({ jobId: 101, postedAt }), makeJob({ jobId: 105, postedAt })];
    expect(selectRecentJob(jobs, [], NOW).job.no).toBe(105);
  });

  it('R5 임시저장(어제) + 게재(10일 전) → 임시저장', () => {
    const result = selectRecentJob(
      [makeJob({ postedAt: daysAgo(10) })],
      [{ draftId: 7, title: '임시저장 공고', savedAt: daysAgo(1) }],
      NOW,
    );
    expect(result.job.isDraft).toBe(true);
    expect(result.button.label).toBe('이어서 작성');
  });

  it('게재 전 공고(게재 일시 없음)는 후보가 아니다', () => {
    const result = selectRecentJob([makeJob({ status: 'WAIT', postedAt: undefined })], [], NOW);
    expect(result.case).toBe('NO_RECENT');
  });
});
