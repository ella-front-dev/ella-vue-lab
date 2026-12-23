// 일자리·지원자 현황과 보유 상품 집계 (명세 §11)
import { isIngJob, isPassInUse } from '@/features/biz-home/shared/rules.js';
import { TARGET } from '@/features/biz-home/shared/targets.js';

const sum = (list, pick) => list.reduce((total, item) => total + (pick(item) ?? 0), 0);

/**
 * @param {{ jobs: import('@/features/biz-home/shared/rules.js').Job[], passes: import('@/features/biz-home/shared/rules.js').Pass[],
 *   coupons: { usable: boolean }[] }} data
 * @param {Date} now
 * @returns {{ stats: { key: string, label: string, value: number, target: string }[],
 *   products: { key: string, label: string, value: number, target: string }[] }}
 */
export const buildSummary = ({ jobs, passes, coupons }, now) => {
  const ingJobs = jobs.filter(job => isIngJob(job, now));
  const passRemain = kind => sum(passes.filter(p => p.kind === kind && isPassInUse(p, now)), p => p.remain);

  return {
    stats: [
      { key: 'ingJob', label: '진행 중 일자리', value: ingJobs.length, target: TARGET.JOB_MANAGE_ING },
      // 지원 취소한 지원자도 센다
      { key: 'applicant', label: '총 지원자', value: sum(ingJobs, j => j.applicantCount), target: TARGET.APPLICANT_LIST },
      { key: 'unread', label: '미열람 지원자', value: sum(ingJobs, j => j.unreadCount), target: TARGET.APPLICANT_UNREAD },
    ],
    products: [
      { key: 'jobPass', label: '정액권', value: passRemain('JOB_PASS'), target: TARGET.JOB_PASS_MANAGE },
      { key: 'resumePass', label: '이력서 열람권', value: passRemain('RESUME_PASS'), target: TARGET.TALENT_MANAGE },
      { key: 'coupon', label: '쿠폰', value: coupons.filter(c => c.usable).length, target: TARGET.COUPON_MANAGE },
    ],
  };
};
