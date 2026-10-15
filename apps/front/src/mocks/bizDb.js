import { applyCaseToCompany, applyCaseToDrafts } from '@/mocks/bizCase.js';
import { atTime, dayText } from '@/mocks/date.js';
import { AREAS, CATEGORIES, ownJobs } from '@/mocks/db.js';

/*
 * 기업 회원 홈 데이터: 회사 정보, 임시저장 공고, 인재(이력서 원본)
 * 조회만 하므로 저장하지 않는다. 날짜는 오늘 기준으로 그때그때 만든다
 * 배너·담당자·인재 판단은 화면 쪽 순수 함수(composable/utils/biz-home)가 하고, 여기서는 원본만 내려준다
 */

/*
 * 기업 회원별 회사 정보
 *  - member: joinType SELF 직접 가입 / PROXY 가입 대행 (proxyManagerName 대행 담당자)
 *  - area: 회사 주소 지역, license: 영업허가증 { status, reason }
 *  - consultant·certifiedUntil: 지금 기업 홈 화면이 쓰는 값
 */
export const COMPANIES = {
  biz01: {
    companyName: '샘플 기업 A',
    certifiedUntil: '2027-03-31',
    consultant: { name: '담당 매니저', phone: '02-0000-0000' },
    member: { joinType: 'SELF' },
    area: AREAS[0],
    license: { status: 'NOT_TARGET' },
  },
  biz02: {
    companyName: '샘플 기업 B',
    certifiedUntil: '',
    consultant: null,
    member: { joinType: 'PROXY', proxyManagerName: '가입 대행 매니저' },
    area: AREAS[2],
    license: { status: 'REQUESTED' },
  },
};

/*
 * 이용권·쿠폰·프로모션 (오늘 기준 날짜라 함수로)
 *  - passes: kind JOB_PASS 정액권 / RESUME_PASS 이력서 열람권, status IN_USE·EXPIRED, remain 남은 건수
 *  - coupons: usable 쓸 수 있는지, isFirstPurchase 첫 구매 쿠폰
 *  - promotions: 진행 중 프로모션, productIds 적용 상품
 */
const holdings = userId => {
  if (userId !== 'biz01') return { passes: [], coupons: [], promotions: [] };
  return {
    passes: [
      { passId: 1, kind: 'JOB_PASS', name: '정액권 90일', status: 'IN_USE', startDate: dayText(-30), endDate: dayText(60), remain: 2 },
      { passId: 2, kind: 'RESUME_PASS', name: '이력서 열람권 30건', status: 'IN_USE', startDate: dayText(-20), endDate: dayText(10), remain: 15 },
      { passId: 3, kind: 'JOB_PASS', name: '정액권 30일', status: 'EXPIRED', startDate: dayText(-80), endDate: dayText(-50), remain: 0 },
    ],
    coupons: [
      { couponId: 1, name: '공고 등록 할인 쿠폰', usable: true, isFirstPurchase: false },
      { couponId: 2, name: '첫 구매 할인 쿠폰', usable: true, isFirstPurchase: true },
      { couponId: 3, name: '기간 지난 쿠폰', usable: false, isFirstPurchase: false },
    ],
    promotions: [{ promotionId: 1, name: '상단 노출 상품 할인', desc: '이번 달에만 20% 할인해요', productIds: ['TOP'] }],
  };
};

// 입금 대기 공고 → 무통장입금 결제 대기
const pendingPaymentsOf = jobs =>
  jobs
    .filter(job => job.payStatus === 'AWAITING_DEPOSIT' && job.deposit)
    .map(job => ({ jobId: job.jobId, registeredAt: job.createdAt, dueAt: job.deposit.dueAt, amount: job.deposit.amount }));

// 공고는 최신 등록순이라 마지막이 첫 공고
const firstRegisteredAt = jobs => jobs[jobs.length - 1]?.createdAt ?? null;

const sumRemain = (passes, kind) =>
  passes.filter(p => p.kind === kind && p.status === 'IN_USE').reduce((total, p) => total + p.remain, 0);

// 회사 정보 + 기업 홈 판단에 쓰는 원본. products는 지금 화면이 쓰는 보유 상품 개수
export const bizCompany = (userId, userName) => {
  const jobs = ownJobs(userId);
  const company = applyCaseToCompany({
    ...COMPANIES[userId],
    ...holdings(userId),
    pendingPayments: pendingPaymentsOf(jobs),
    firstJobRegisteredAt: firstRegisteredAt(jobs),
  });
  return {
    ...company,
    managerName: userName,
    products: {
      fixedTicket: sumRemain(company.passes, 'JOB_PASS'),
      resumeTicket: sumRemain(company.passes, 'RESUME_PASS'),
      coupon: company.coupons.filter(c => c.usable).length,
    },
  };
};

// 임시저장 공고 (저장 일시 최신순). biz01만 있음
export const bizDrafts = userId => {
  const drafts =
    userId === 'biz01'
      ? [
          { draftId: 9001, title: '디자인 담당자 채용 (작성 중)', savedAt: atTime(dayText(-1), 18, 30) },
          { draftId: 9002, title: '영업 담당자 채용 (작성 중)', savedAt: atTime(dayText(-120), 11) },
        ]
      : [];
  return applyCaseToDrafts(drafts);
};

/*
 * 인재 이력서 원본. 이름은 가리지 않은 값 (가리기는 화면 쪽)
 * 희망 근무지·업직종은 공고와 같은 AREAS·CATEGORIES에서 고른다
 */
const SURNAMES = ['김', '이', '박', '최', '정', '강', '조', '윤'];
const TITLES = [
  '책임감 있게 끝까지 해내는 지원자입니다',
  '소통을 잘하고 빠르게 배웁니다',
  '현장 경험이 많은 경력자입니다',
  '꼼꼼하게 일정을 관리합니다',
];

export const RESUMES = Array.from({ length: 24 }, (_, i) => ({
  id: `R${100 + i}`,
  name: `${SURNAMES[i % SURNAMES.length]}샘플`,
  gender: i % 2 ? 'F' : 'M',
  age: 21 + ((i * 7) % 30),
  isPublic: i % 6 !== 5,
  areas: i % 3 === 0 ? [AREAS[i % AREAS.length], AREAS[(i + 1) % AREAS.length]] : [AREAS[i % AREAS.length]],
  jobs: [CATEGORIES[i % CATEGORIES.length], CATEGORIES[(i + 2) % CATEGORIES.length]].map(c => ({ mid: c.categoryName })),
  careerMonths: i % 4 === 0 ? null : (i * 7) % 120,
  title: TITLES[i % TITLES.length],
}));

// 우리 회사에 지원했거나 이력서를 열람한 인재 (추천에서 뺀다)
const RESUME_HISTORY = {
  biz01: { appliedIds: ['R100'], viewedIds: ['R108'] },
  biz02: { appliedIds: [], viewedIds: [] },
};

export const bizResumes = userId => ({
  list: RESUMES,
  ...(RESUME_HISTORY[userId] ?? { appliedIds: [], viewedIds: [] }),
});
