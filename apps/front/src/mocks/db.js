/*
 * MSW 메모리 DB
 * 등록·수정·삭제 결과는 localStorage.mswDb에 저장해 새로고침해도 남는다. 처음 상태로: __mock.reset()
 */
const STORAGE_KEY = 'mswDb';

export const CATEGORIES = [
  { categoryCode: 'DEV', categoryName: '개발' },
  { categoryCode: 'DESIGN', categoryName: '디자인' },
  { categoryCode: 'PLAN', categoryName: '기획' },
  { categoryCode: 'MARKETING', categoryName: '마케팅' },
  { categoryCode: 'SALES', categoryName: '영업' },
];

// 로그인 계정. 비밀번호는 모두 test1234
// locked: 비밀번호가 맞아도 잠긴 계정으로 응답
export const USERS = [
  { userId: 'user01', password: 'test1234', userName: '개인 회원', memberType: 'PERSON' },
  { userId: 'biz01', password: 'test1234', userName: '기업 회원', memberType: 'COMPANY' },
  { userId: 'biz02', password: 'test1234', userName: '다른 기업 회원', memberType: 'COMPANY' },
  { userId: 'lock01', password: 'test1234', userName: '잠긴 회원', memberType: 'PERSON', locked: true },
];

const pad = n => `${n}`.padStart(2, '0');
const toDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (base, days) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
};

const categoryName = code => CATEGORIES.find(c => c.categoryCode === code)?.categoryName ?? '';

// 기업 회원별 회사 정보와 보유 상품 (조회만 하므로 저장하지 않는다)
export const COMPANIES = {
  biz01: {
    companyName: '샘플 기업 A',
    certifiedUntil: '2027-03-31',
    consultant: { name: '담당 매니저', phone: '02-0000-0000' },
    products: { fixedTicket: 2, resumeTicket: 15, coupon: 4 },
  },
  biz02: {
    companyName: '샘플 기업 B',
    certifiedUntil: '',
    consultant: null,
    products: { fixedTicket: 0, resumeTicket: 3, coupon: 0 },
  },
};

// 추천 인재. 이름은 가린 형태로만 내려준다
export const TALENTS = Array.from({ length: 8 }, (_, i) => ({
  talentId: 500 + i,
  maskedName: `${['김', '이', '박', '최', '정', '강', '조', '윤'][i]}○○`,
  gender: i % 2 ? '여' : '남',
  age: 24 + ((i * 7) % 25),
  title: [
    '책임감 있게 끝까지 해내는 지원자입니다',
    '소통을 잘하고 빠르게 배웁니다',
    '현장 경험이 많은 경력자입니다',
    '꼼꼼하게 일정을 관리합니다',
  ][i % 4],
  regions: [['부산 해운대구'], ['대전 유성구', '대전 서구'], ['인천 연수구'], ['광주 북구', '광주 동구']][i % 4],
  career: i % 3 === 0 ? '신입' : `경력 ${1 + ((i * 5) % 17)}년`,
  jobs: [CATEGORIES[i % CATEGORIES.length].categoryName, CATEGORIES[(i + 2) % CATEGORIES.length].categoryName],
}));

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
 */
const seed = () => {
  const today = new Date();
  const jobs = Array.from({ length: 23 }, (_, i) => {
    const category = CATEGORIES[i % CATEGORIES.length];
    const status = i % 6 === 5 ? 'WAIT' : i % 7 === 6 ? 'CLOSED' : 'OPEN';
    const applicantCount = (i * 7) % 30;
    return {
      jobId: 1000 + i,
      title: `${category.categoryName} 담당자 채용 ${i + 1}`,
      categoryCode: category.categoryCode,
      categoryName: category.categoryName,
      description: `${category.categoryName} 직무 샘플 공고 ${i + 1}의 내용입니다.`,
      startDate: toDate(addDays(today, -i)),
      closeDate: toDate(addDays(today, status === 'CLOSED' ? -1 : 30 - i)),
      createdAt: toDate(addDays(today, -i)),
      viewCount: (i * 37) % 500,
      ownerId: i % 4 === 3 ? 'biz02' : 'biz01',
      status,
      applicantCount,
      unreadCount: Math.min(applicantCount, (i * 3) % 10),
    };
  });
  return { jobs, nextId: 1000 + jobs.length };
};

let state = null;

const load = () => {
  if (state) return state;
  try {
    state = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? seed();
  } catch (e) {
    state = seed();
  }
  // 항목이 추가되기 전에 저장된 공고는 기본값으로 채운다 (작성자는 biz01, 상태는 진행 중)
  state.jobs.forEach(job => {
    job.ownerId ??= 'biz01';
    job.status ??= 'OPEN';
    job.startDate ??= job.createdAt;
    job.applicantCount ??= 0;
    job.unreadCount ??= 0;
  });
  return state;
};

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

export const resetDb = () => {
  state = null;
  localStorage.removeItem(STORAGE_KEY);
};

// 목록: 최신 등록순, keyword는 제목 포함 검색. 진행 중 공고만 (대기·마감은 빼고)
export const findJobs = ({ page = 1, size = 10, keyword = '', categoryCode = '' }) => {
  const filtered = load().jobs.filter(
    job =>
      job.status === 'OPEN' &&
      (!keyword || job.title.includes(keyword)) &&
      (!categoryCode || job.categoryCode === categoryCode),
  );
  const start = (Number(page) - 1) * Number(size);
  return {
    list: filtered.slice(start, start + Number(size)).map(({ description: _d, ...rest }) => rest),
    totalCount: filtered.length,
  };
};

export const findJob = (jobId, { countView = false } = {}) => {
  const job = load().jobs.find(j => j.jobId === Number(jobId));
  if (job && countView) {
    job.viewCount += 1;
    save();
  }
  return job;
};

export const insertJob = ({ title, categoryCode, description, closeDate }, ownerId) => {
  const db = load();
  const today = toDate(new Date());
  const job = {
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
  };
  db.nextId += 1;
  db.jobs.unshift(job);
  save();
  return job;
};

export const updateJob = (jobId, { title, categoryCode, description, closeDate }) => {
  const job = findJob(jobId);
  if (!job) return undefined;
  Object.assign(job, { title, categoryCode, categoryName: categoryName(categoryCode), description, closeDate });
  // 마감일을 바꾸면 마감 여부도 다시 맞춘다 (대기 공고는 그대로)
  if (job.status !== 'WAIT') job.status = closeDate < toDate(new Date()) ? 'CLOSED' : 'OPEN';
  save();
  return job;
};

export const deleteJob = jobId => {
  const db = load();
  const before = db.jobs.length;
  db.jobs = db.jobs.filter(j => j.jobId !== Number(jobId));
  save();
  return db.jobs.length < before;
};

// 기업 회원의 공고 (최신 등록순)
const ownJobs = ownerId => load().jobs.filter(job => job.ownerId === ownerId);

// 기업 홈 현황: 진행 중 공고 수, 총 지원자, 미열람 지원자, 최근 공고
export const bizSummary = ownerId => {
  const jobs = ownJobs(ownerId);
  const sum = key => jobs.reduce((total, job) => total + job[key], 0);
  const { description: _d, ...recentJob } = jobs[0] ?? {};
  return {
    stats: {
      openJobCount: jobs.filter(job => job.status === 'OPEN').length,
      applicantCount: sum('applicantCount'),
      unreadCount: sum('unreadCount'),
    },
    recentJob: jobs.length ? recentJob : null,
  };
};

// 기업 회원의 상태별 공고: 목록 + 상태별 건수
export const findBizJobs = (ownerId, { status = 'OPEN', size = 3 }) => {
  const jobs = ownJobs(ownerId);
  const count = value => jobs.filter(job => job.status === value).length;
  return {
    list: jobs
      .filter(job => job.status === status)
      .slice(0, Number(size))
      .map(({ description: _d, ...rest }) => rest),
    counts: { OPEN: count('OPEN'), WAIT: count('WAIT'), CLOSED: count('CLOSED') },
  };
};

// 재등록: 같은 내용으로 오늘부터 30일 동안 게재하는 새 공고를 만든다
export const repostJob = (jobId, ownerId) => {
  const job = findJob(jobId);
  if (!job) return undefined;
  const { title, categoryCode, description } = job;
  return insertJob({ title, categoryCode, description, closeDate: toDate(addDays(new Date(), 30)) }, ownerId);
};
