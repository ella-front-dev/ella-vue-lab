import { atTime, dayText, nowText, shiftText } from '@/mocks/date';
import type { Company, Draft, Job, LicenseStatus } from '@/types';

// 상황 하나: 회사 정보·공고·임시저장 응답을 바꾸는 함수 (없으면 그대로)
export interface BizCase {
  company?: (company: Company, original?: Company) => Company;
  jobs?: <T extends Job>(jobs: T[]) => T[];
  drafts?: (drafts: Draft[]) => Draft[];
}

/*
 * 기업 홈 상황 바꾸기 (배너·최근 일자리·담당자·코치마크 확인용)
 * localStorage.mswBizCase에 둔다. 콘솔에서 __mock.bizCase('deposit')로 바꾸면 새로고침된다
 * 저장된 데이터는 바꾸지 않고, 기업 홈 API(/v1/biz/*)가 돌려주는 값만 바꾼다
 *
 *  - default : 처음 데이터 그대로 (배너 여러 개가 대상 → 새로고침마다 달라질 수 있음)
 *  - 배너 하나만 대상이 되게 (나머지 배너 조건은 모두 끈다)
 *      none, license-requested, license-pending, license-rejected, license-approved, license-canceled,
 *      deposit, promotion, reregister, coupon, pass-expiring, resume-pass-expiring, unread
 *    reregister는 공고 날짜를 100일 앞으로 옮기므로 최근 일자리도 '최근 기간에 없음'이 된다
 *  - no-jobs      : 공고·임시저장 없음 (최근 일자리 없음, 대행 담당자, 코치마크, 회사 지역 기준 인재)
 *  - first-job    : 가장 최근 공고 하나만 남김 (첫 공고 등록 직후 → 코치마크)
 *  - recent-draft : 방금 저장한 임시저장 공고가 있음 (최근 일자리가 임시저장)
 * unread·reregister는 공고가 있는 계정(biz01·biz02)에서만 확인된다
 */

const LICENSE_REASON: Partial<Record<LicenseStatus, string>> = {
  REJECTED: '제출한 서류의 사업자 정보가 회원 정보와 달라요.',
  CANCELED: '제출한 서류의 유효 기간이 지났어요.',
};

const license = (status: LicenseStatus) => (company: Company): Company => ({ ...company, license: { status, reason: LICENSE_REASON[status] } });

// 배너 조건을 모두 끈 상태: 영업허가증 대상 아님, 결제 대기·프로모션 없음,
// 쓸 수 있는 쿠폰은 첫 구매 쿠폰만, 이용권 종료일은 넉넉히, 미열람 지원자 0
const quietCompany = (company: Company): Company => ({
  ...company,
  license: { status: 'NOT_TARGET' },
  pendingPayments: [],
  promotions: [],
  coupons: company.coupons.filter(coupon => !coupon.usable || coupon.isFirstPurchase),
  passes: company.passes.map(pass => (pass.status === 'IN_USE' ? { ...pass, endDate: dayText(60) } : pass)),
});
const quietJobs = <T extends Job>(jobs: T[]): T[] => jobs.map(job => ({ ...job, unreadCount: 0 }));

const quiet = (patch: BizCase = {}): BizCase => ({
  company: company => (patch.company ?? ((c: Company) => c))(quietCompany(company), company),
  jobs: jobs => (patch.jobs ?? (j => j))(quietJobs(jobs)),
  drafts: patch.drafts,
});

const SHIFT_DAYS = -100;
const shiftJob = <T extends Job>(job: T): T => ({
  ...job,
  createdAt: shiftText(job.createdAt, SHIFT_DAYS),
  startDate: shiftText(job.startDate, SHIFT_DAYS),
  postedAt: shiftText(job.postedAt, SHIFT_DAYS),
});

export const BIZ_CASES: Record<string, BizCase> = {
  default: {},
  none: quiet(),
  'license-requested': quiet({ company: license('REQUESTED') }),
  'license-pending': quiet({ company: license('PENDING') }),
  'license-rejected': quiet({ company: license('REJECTED') }),
  'license-approved': quiet({ company: license('APPROVED') }),
  'license-canceled': quiet({ company: license('CANCELED') }),
  // 입금 대기 공고가 있으면 그 결제 대기를 그대로, 없으면(biz02) 하나 만든다
  deposit: quiet({
    company: (company, original) => ({
      ...company,
      // quiet()가 원래 값을 함께 넘긴다
      pendingPayments: original!.pendingPayments.length
        ? original!.pendingPayments
        : [{ registeredAt: atTime(dayText(-1), 10), dueAt: dayText(2), amount: 55000 }],
    }),
  }),
  promotion: quiet({
    company: company => ({
      ...company,
      promotions: [{ promotionId: 1, name: '상단 노출 상품 할인', desc: '이번 달에만 20% 할인해요', productIds: ['TOP'] }],
    }),
  }),
  reregister: quiet({ jobs: jobs => jobs.map(shiftJob), drafts: drafts => drafts.map(d => ({ ...d, savedAt: shiftText(d.savedAt, SHIFT_DAYS) })) }),
  coupon: quiet({
    company: company => ({
      ...company,
      coupons: [...company.coupons, { couponId: 99, name: '공고 등록 할인 쿠폰', usable: true, isFirstPurchase: false }],
    }),
  }),
  'pass-expiring': quiet({
    company: company => ({
      ...company,
      passes: [...company.passes, { passId: 99, kind: 'JOB_PASS', name: '정액권 30일', status: 'IN_USE', startDate: dayText(-20), endDate: dayText(5), remain: 3 }],
    }),
  }),
  'resume-pass-expiring': quiet({
    company: company => ({
      ...company,
      passes: [...company.passes, { passId: 98, kind: 'RESUME_PASS', name: '이력서 열람권 30건', status: 'IN_USE', startDate: dayText(-20), endDate: dayText(5), remain: 7 }],
    }),
  }),
  // 미열람 지원자는 공고에서 오므로 공고만 그대로 둔다
  unread: { company: quietCompany },
  'no-jobs': { jobs: () => [], drafts: () => [] },
  'first-job': { jobs: jobs => jobs.slice(0, 1) },
  'recent-draft': {
    drafts: drafts => [{ draftId: 9100, title: '방금 저장한 공고', savedAt: nowText() }, ...drafts],
  },
};

export const getBizCase = () => {
  const value = localStorage.getItem('mswBizCase');
  return Object.hasOwn(BIZ_CASES, value as string) ? (value as string) : 'default';
};

const current = () => BIZ_CASES[getBizCase()];

// 공고 목록 (최신 등록순으로 받은 것)에 지금 상황을 입힌다
export const applyCaseToJobs = <T extends Job>(jobs: T[]): T[] => (current().jobs ?? (v => v))(jobs);
// 회사 정보 (영업허가증·결제 대기·프로모션·쿠폰·이용권 포함)에 지금 상황을 입힌다
export const applyCaseToCompany = (company: Company): Company => (current().company ?? (v => v))(company);
export const applyCaseToDrafts = (drafts: Draft[]): Draft[] => (current().drafts ?? (v => v))(drafts);
