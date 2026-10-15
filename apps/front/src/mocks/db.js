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

const seed = () => {
  const today = new Date();
  const jobs = Array.from({ length: 23 }, (_, i) => {
    const category = CATEGORIES[i % CATEGORIES.length];
    return {
      jobId: 1000 + i,
      title: `${category.categoryName} 담당자 채용 ${i + 1}`,
      categoryCode: category.categoryCode,
      categoryName: category.categoryName,
      description: `${category.categoryName} 직무 샘플 공고 ${i + 1}의 내용입니다.`,
      closeDate: toDate(addDays(today, 30 - i)),
      createdAt: toDate(addDays(today, -i)),
      viewCount: (i * 37) % 500,
      ownerId: i % 4 === 3 ? 'biz02' : 'biz01',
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
  // 작성자 정보가 생기기 전에 저장된 공고는 biz01 것으로 본다
  state.jobs.forEach(job => {
    job.ownerId ??= 'biz01';
  });
  return state;
};

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

export const resetDb = () => {
  state = null;
  localStorage.removeItem(STORAGE_KEY);
};

// 목록: 최신 등록순, keyword는 제목 포함 검색
export const findJobs = ({ page = 1, size = 10, keyword = '', categoryCode = '' }) => {
  const filtered = load().jobs.filter(
    job => (!keyword || job.title.includes(keyword)) && (!categoryCode || job.categoryCode === categoryCode),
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
  const job = {
    jobId: db.nextId,
    title,
    categoryCode,
    categoryName: categoryName(categoryCode),
    description: description ?? '',
    closeDate,
    createdAt: toDate(new Date()),
    viewCount: 0,
    ownerId,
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
