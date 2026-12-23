// 테스트용 기준 시각과 데이터 만들기
import { addDays, formatDate } from '../text.js';

// 2026-10-15 10:00 (브라우저 기준 시각)
export const NOW = new Date(2026, 9, 15, 10, 0, 0);

// n일 전·후 날짜 'YYYY-MM-DD'
export const daysAgo = n => formatDate(addDays(NOW, -n));
export const daysLater = n => formatDate(addDays(NOW, n));

// 항상 같은 값을 돌려주는 random
export const fixedRandom = value => () => value;

export const makeJob = (overrides = {}) => ({
  jobId: 100,
  title: '샘플 공고',
  status: 'OPEN',
  productType: 'FREE',
  createdAt: daysAgo(5),
  postedAt: daysAgo(5),
  startDate: daysAgo(5),
  closeDate: daysLater(25),
  channel: 'SELF',
  categoryName: '개발',
  area: { big: '서울', mid: '강남구' },
  viewCount: 0,
  applicantCount: 0,
  unreadCount: 0,
  ...overrides,
});

export const makePass = (overrides = {}) => ({
  kind: 'JOB_PASS',
  name: '정액권 10건',
  status: 'IN_USE',
  startDate: daysAgo(30),
  endDate: daysLater(15),
  remain: 3,
  ...overrides,
});

// 아무 배너도 대상이 아닌 기본 상태 (최근 등록한 진행 중 공고가 있어 재등록 배너도 아님)
export const makeContext = (overrides = {}) => ({
  companyName: '샘플 기업',
  license: null,
  pendingPayments: [],
  promotions: [],
  jobs: [makeJob()],
  coupons: [],
  passes: [],
  unreadApplicants: 0,
  ...overrides,
});
