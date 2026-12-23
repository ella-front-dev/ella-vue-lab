import { http } from 'msw';
import { FAQS, NOTICES } from '@/mocks/db';
import { common, getScenario, ok } from '@/mocks/scenario';

// 공지사항·자주하는 질문 서버 흉내. 로그인 없이 조회
const P = import.meta.env.VITE_JOB_PREFIX;

const pad = (n: number) => `${n}`.padStart(2, '0');
const daysAgo = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const sizeOf = (request: Request) => Number(new URL(request.url).searchParams.get('size') || 5);

export const boardHandlers = [
  // 공지사항: ?size=
  http.get(`${P}/v1/notices`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    if (getScenario() === 'empty') return ok({ list: [] });
    const list = NOTICES.slice(0, sizeOf(request)).map((notice, i) => ({ ...notice, createdAt: daysAgo(i * 3) }));
    return ok({ list });
  }),

  // 자주하는 질문: ?size=
  http.get(`${P}/v1/faqs`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    if (getScenario() === 'empty') return ok({ list: [] });
    return ok({ list: FAQS.slice(0, sizeOf(request)) });
  }),
];
