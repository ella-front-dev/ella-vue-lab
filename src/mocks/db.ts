import { applyCaseToJobs } from '@/mocks/bizCase';
import { addDays, atTime, dateText as toDate, nowText } from '@/mocks/date';
import type { Area, Category, Job, JobChannel, MemberType, ProductType } from '@/types';

// MSW가 저장하는 공고: 화면용 공고 + 작성자·분류 코드·본문
export interface MockJob extends Job {
  categoryCode: string;
  categoryName: string;
  description: string;
  ownerId: string;
}

export interface MockUser {
  userId: string;
  password: string;
  userName: string;
  memberType: MemberType;
  locked?: boolean;
}

// 공고 번호는 주소(:jobId)에서 오면 문자열이다
export type JobIdParam = number | string | readonly string[] | undefined;

interface DbState {
  jobs: MockJob[];
  nextId: number;
}

export interface JobInput {
  title: string;
  categoryCode: string;
  description?: string;
  closeDate: string;
  area?: Area;
}

/*
 * MSW 메모리 DB
 * 등록·수정·삭제 결과는 localStorage.mswDb에 저장해 새로고침해도 남는다. 처음 상태로: __mock.reset()
 */
const STORAGE_KEY = 'mswDb';

export const CATEGORIES: Category[] = [
  { categoryCode: 'DEV', categoryName: '개발' },
  { categoryCode: 'DESIGN', categoryName: '디자인' },
  { categoryCode: 'PLAN', categoryName: '기획' },
  { categoryCode: 'MARKETING', categoryName: '마케팅' },
  { categoryCode: 'SALES', categoryName: '영업' },
];

// 로그인 계정. 비밀번호는 모두 test1234
// locked: 비밀번호가 맞아도 잠긴 계정으로 응답
export const USERS: MockUser[] = [
  { userId: 'user01', password: 'test1234', userName: '개인 회원', memberType: 'PERSON' },
  { userId: 'biz01', password: 'test1234', userName: '기업 회원', memberType: 'COMPANY' },
  { userId: 'biz02', password: 'test1234', userName: '다른 기업 회원', memberType: 'COMPANY' },
  { userId: 'lock01', password: 'test1234', userName: '잠긴 회원', memberType: 'PERSON', locked: true },
];

const categoryName = (code: string) => CATEGORIES.find(c => c.categoryCode === code)?.categoryName ?? '';

// 근무 지역·희망 근무지·회사 주소 지역 (대지역·중지역)
export const AREAS: Area[] = [
  { big: '서울', mid: '강남구' },
  { big: '서울', mid: '마포구' },
  { big: '경기', mid: '성남시' },
  { big: '부산', mid: '해운대구' },
];

export const NOTICES = [
  '시스템 정기 작업 일정 안내',
  '기업 회원 이용약관 개정 안내',
  '새 기능: 공고 재등록',
  '고객센터 상담 시간 변경',
  '이력서 열람권 사용 기준 안내',
  '연휴 기간 문의 답변 지연 안내',
].map((title, i) => ({ noticeId: 100 + i, title }));

export const FAQS = [
  '공고 마감일을 늘릴 수 있나요?',
  '공고가 검색되지 않아요.',
  '아이디를 다른 계정으로 바꿀 수 있나요?',
  '비밀번호는 어디에서 바꾸나요?',
  '이력서 열람권은 어떻게 쓰나요?',
  '공고를 다시 올리려면 어떻게 하나요?',
].map((question, i) => ({ faqId: 200 + i, question }));

/*
 * 공고 상태: OPEN 진행 중, WAIT 대기(게시 전), CLOSED 마감
 * 지원자 수·미열람 수는 숫자로만 둔다 (지원자 목록은 아직 없음)
 *
 * 기업 홈에서 쓰는 항목
 *  - productType: PAID 유료(productName, paidEndDate) / FREE 무료 / BRAND 브랜드
 *  - payStatus: PAID 결제 완료 / AWAITING_DEPOSIT 입금 대기(deposit에 입금 정보). 무료는 없음
 *  - reviewStatus: BEFORE 검수 전 / AFTER 검수 후, reserved·reservedDate: 예약 게재
 *  - postedAt: 게재 일시 (대기 공고는 null), channel: SELF 직접 / BRANCH 지점 / CRM (managerName·Phone 담당자)
 *  - area: 근무 지역 { big, mid }
 */
const PRODUCT_NAMES = ['상단 노출 상품', '추천 공고 상품', '강조 표시 상품'];

const MANAGERS: Partial<Record<JobChannel, { managerName: string; managerPhone: string }>> = {
  BRANCH: { managerName: '지점 매니저', managerPhone: '02-0000-1111' },
  CRM: { managerName: '고객관리 매니저', managerPhone: '02-0000-2222' },
};

// 대기 공고 (번호 → 대기 중 경우). 11은 biz02, 나머지는 biz01 공고
const RESERVE_AFTER_DAYS = 3;
const paid = (i: number): Partial<MockJob> => ({ productType: 'PAID', productName: PRODUCT_NAMES[i % PRODUCT_NAMES.length] });
const WAIT_JOBS: Record<number, (i: number) => Partial<MockJob>> = {
  2: i => ({ ...paid(i), payStatus: 'PAID', reserved: true, reservedDate: toDate(addDays(new Date(), RESERVE_AFTER_DAYS)) }),
  5: i => ({
    ...paid(i),
    payStatus: 'AWAITING_DEPOSIT',
    deposit: { amount: 55000, bank: '샘플은행', account: '000-0000-0000', holder: '샘플 운영사', dueAt: toDate(addDays(new Date(), 2)) },
  }),
  9: () => ({ productType: 'FREE', reviewStatus: 'BEFORE' }),
  // 기업 홈 탭에는 최근 3건만 보이므로 이 공고는 더보기에서
  16: () => ({ productType: 'FREE', reviewStatus: 'AFTER' }),
  // 결제 완료·예약 아님: 대기 중 경우에 없는 공고 (버튼 없음)
  11: i => ({ ...paid(i), payStatus: 'PAID' }),
};

const PRODUCT_TYPES: ProductType[] = ['PAID', 'FREE', 'BRAND'];
const CHANNELS: JobChannel[] = ['SELF', 'BRANCH', 'SELF', 'CRM', 'SELF'];

// 게재된 공고(진행 중·마감)
const postedJob = (i: number, start: Date): Partial<MockJob> => {
  const productType = PRODUCT_TYPES[i % PRODUCT_TYPES.length];
  return {
    productType,
    ...(productType === 'FREE' ? {} : { payStatus: 'PAID' }),
    ...(productType === 'PAID' ? { productName: PRODUCT_NAMES[i % PRODUCT_NAMES.length] } : {}),
    reviewStatus: 'AFTER',
    // 그날 0시: 오늘 게재한 공고도 지금보다 늦지 않게
    postedAt: atTime(toDate(start), 0, 0),
  };
};

// 대기 공고: 예약이면 예약일부터, 아니면 오늘부터 30일. 아직 게재 전이라 지원자 없음
const waitJob = (i: number, today: Date): Partial<MockJob> => {
  const fields = WAIT_JOBS[i](i);
  const start = fields.reserved ? addDays(today, RESERVE_AFTER_DAYS) : today;
  return { reviewStatus: 'BEFORE', ...fields, startDate: toDate(start), closeDate: toDate(addDays(start, 30)), postedAt: null };
};

const seed = (): DbState => {
  const today = new Date();
  const jobs = Array.from({ length: 23 }, (_, i) => {
    const category = CATEGORIES[i % CATEGORIES.length];
    const status: Job['status'] = WAIT_JOBS[i] ? 'WAIT' : i % 7 === 6 ? 'CLOSED' : 'OPEN';
    const applicantCount = status === 'WAIT' ? 0 : (i * 7) % 30;
    const start = addDays(today, -i);
    const channel = CHANNELS[i % CHANNELS.length];
    const job = {
      jobId: 1000 + i,
      title: `${category.categoryName} 담당자 채용 ${i + 1}`,
      categoryCode: category.categoryCode,
      categoryName: category.categoryName,
      description: `${category.categoryName} 직무 샘플 공고 ${i + 1}의 내용입니다.`,
      startDate: toDate(start),
      closeDate: toDate(addDays(today, status === 'CLOSED' ? -1 : 30 - i)),
      createdAt: toDate(start),
      viewCount: status === 'WAIT' ? 0 : (i * 37) % 500,
      ownerId: i % 4 === 3 ? 'biz02' : 'biz01',
      status,
      applicantCount,
      unreadCount: Math.min(applicantCount, (i * 3) % 10),
      reserved: false,
      channel,
      ...MANAGERS[channel],
      area: AREAS[i % AREAS.length],
      ...(status === 'WAIT' ? waitJob(i, today) : postedJob(i, start)),
    } as MockJob;
    if (job.productType === 'PAID') job.paidEndDate = job.closeDate;
    return job;
  });
  return { jobs, nextId: 1000 + jobs.length };
};

let state: DbState | null = null;

const load = (): DbState => {
  if (state) return state;
  try {
    state = (JSON.parse(localStorage.getItem(STORAGE_KEY) as string) as DbState | null) ?? seed();
  } catch (e) {
    state = seed();
  }
  // 항목이 추가되기 전에 저장된 공고는 기본값으로 채운다 (작성자는 biz01, 상태는 진행 중, 직접 등록한 무료 공고)
  state!.jobs.forEach(job => {
    job.ownerId ??= 'biz01';
    job.status ??= 'OPEN';
    job.startDate ??= job.createdAt;
    job.applicantCount ??= 0;
    job.unreadCount ??= 0;
    job.productType ??= 'FREE';
    job.reviewStatus ??= 'AFTER';
    job.reserved ??= false;
    job.postedAt ??= job.status === 'WAIT' ? null : atTime(job.startDate as string);
    job.channel ??= 'SELF';
    job.area ??= AREAS[0];
  });
  return state!;
};

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

export const resetDb = () => {
  state = null;
  localStorage.removeItem(STORAGE_KEY);
};

// 공개 목록·상세에 내보내지 않는 항목 (기업 회원 본인만 보는 결제·담당자 정보)
const PRIVATE_KEYS = ['payStatus', 'deposit', 'managerName', 'managerPhone'];
const omit = (job: MockJob, keys: string[]) => Object.fromEntries(Object.entries(job).filter(([key]) => !keys.includes(key)));
export const publicJob = (job: MockJob) => omit(job, PRIVATE_KEYS);

// 목록: 최신 등록순, keyword는 제목 포함 검색. 진행 중 공고만 (대기·마감은 빼고)
export const findJobs = ({
  page = 1,
  size = 10,
  keyword = '',
  categoryCode = '',
}: {
  page?: number | string;
  size?: number | string;
  keyword?: string;
  categoryCode?: string;
}) => {
  const filtered = load().jobs.filter(
    job =>
      job.status === 'OPEN' &&
      (!keyword || job.title.includes(keyword)) &&
      (!categoryCode || job.categoryCode === categoryCode),
  );
  const start = (Number(page) - 1) * Number(size);
  return {
    list: filtered.slice(start, start + Number(size)).map(job => omit(job, ['description', ...PRIVATE_KEYS])),
    totalCount: filtered.length,
  };
};

export const findJob = (jobId: JobIdParam, { countView = false }: { countView?: boolean } = {}): MockJob | undefined => {
  const job = load().jobs.find(j => j.jobId === Number(jobId));
  if (job && countView) {
    job.viewCount += 1;
    save();
  }
  return job;
};

// 직접 등록한 무료 공고로 바로 게재. 등록 화면에 지역 입력이 없어 근무 지역(area)은 부르는 쪽이 정한다 (없으면 첫 지역)
export const insertJob = ({ title, categoryCode, description, closeDate, area }: JobInput, ownerId: string): MockJob => {
  const db = load();
  const today = toDate(new Date());
  const job: MockJob = {
    jobId: db.nextId,
    title,
    categoryCode,
    categoryName: categoryName(categoryCode),
    description: description ?? '',
    startDate: today,
    closeDate,
    createdAt: today,
    viewCount: 0,
    ownerId,
    status: 'OPEN',
    applicantCount: 0,
    unreadCount: 0,
    productType: 'FREE',
    reviewStatus: 'AFTER',
    reserved: false,
    postedAt: nowText(),
    channel: 'SELF',
    area: area ?? AREAS[0],
  };
  db.nextId += 1;
  db.jobs.unshift(job);
  save();
  return job;
};

export const updateJob = (jobId: JobIdParam, { title, categoryCode, description, closeDate }: JobInput): MockJob | undefined => {
  const job = findJob(jobId);
  if (!job) return undefined;
  Object.assign(job, { title, categoryCode, categoryName: categoryName(categoryCode), description, closeDate });
  // 마감일을 바꾸면 마감 여부도 다시 맞춘다 (대기 공고는 그대로)
  if (job.status !== 'WAIT') job.status = closeDate < toDate(new Date()) ? 'CLOSED' : 'OPEN';
  save();
  return job;
};

export const deleteJob = (jobId: JobIdParam) => {
  const db = load();
  const before = db.jobs.length;
  db.jobs = db.jobs.filter(j => j.jobId !== Number(jobId));
  save();
  return db.jobs.length < before;
};

// 기업 회원의 공고 (최신 등록순). 기업 홈 상황(__mock.bizCase)을 입힌 복사본
export const ownJobs = (ownerId: string): MockJob[] => applyCaseToJobs(load().jobs.filter(job => job.ownerId === ownerId));

// 기업 회원의 상태별 공고: 목록 + 상태별 건수. status=ALL이면 전부, size가 0이면 개수 제한 없음
export const findBizJobs = (ownerId: string, { status = 'OPEN', size = 3 }: { status?: string; size?: number | string }) => {
  const jobs = ownJobs(ownerId);
  const count = (value: Job['status']) => jobs.filter(job => job.status === value).length;
  return {
    list: jobs
      .filter(job => status === 'ALL' || job.status === status)
      .slice(0, Number(size) > 0 ? Number(size) : undefined)
      .map(({ description: _d, ...rest }) => rest),
    counts: { OPEN: count('OPEN'), WAIT: count('WAIT'), CLOSED: count('CLOSED') },
  };
};

// 재등록: 같은 내용·근무 지역으로 오늘부터 30일 동안 게재하는 새 공고를 만든다
export const repostJob = (jobId: JobIdParam, ownerId: string): MockJob | undefined => {
  const job = findJob(jobId);
  if (!job) return undefined;
  const { title, categoryCode, description, area } = job;
  return insertJob({ title, categoryCode, description, area, closeDate: toDate(addDays(new Date(), 30)) }, ownerId);
};

// 즉시 게재할 수 있는 공고: 결제를 마친 예약 대기 공고
export const canPublishNow = (job: MockJob) => job.status === 'WAIT' && job.payStatus === 'PAID' && job.reserved;

// 즉시 게재: 예약을 풀고 지금부터 게재한다 (종료일은 그대로)
export const publishJob = (jobId: JobIdParam): MockJob | undefined => {
  const job = findJob(jobId);
  if (!job || !canPublishNow(job)) return undefined;
  Object.assign(job, { status: 'OPEN', reserved: false, reservedDate: null, startDate: toDate(new Date()), postedAt: nowText() });
  save();
  return job;
};
