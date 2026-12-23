import { delay, HttpResponse } from 'msw';

/*
 * MSW 시나리오와 공통 응답
 * 시나리오는 localStorage.mswScenario에 둔다. 콘솔에서 __mock.scenario('empty')로 바꾸면 새로고침된다
 *  - success     : 정상 (기본값)
 *  - empty       : 목록·분류가 빈 결과
 *  - error       : 모든 API가 HTTP 500
 *  - forbidden   : 로그인이 필요한 API가 HTTP 403
 *  - slow        : 모든 API가 3초 늦게 응답
 *  - maintenance : 점검 중 (점검 화면)
 */
export const SCENARIOS = ['success', 'empty', 'error', 'forbidden', 'slow', 'maintenance'];

export const getScenario = () => {
  const value = localStorage.getItem('mswScenario');
  return SCENARIOS.includes(value as string) ? (value as string) : 'success';
};

// 응답 형식: { code, msg, data }. 성공은 code '0000'
export const ok = (data: unknown = null) => HttpResponse.json({ code: '0000', msg: '성공', data });

export const fail = (code: string, msg: string, status: number = 200) => HttpResponse.json({ code, msg, data: null }, { status });

/*
 * 모든 핸들러가 맨 앞에서 부른다: 지연을 주고, error 시나리오면 HTTP 500 응답을 돌려준다
 *   const blocked = await common(); if (blocked) return blocked;
 */
export const common = async () => {
  await delay(getScenario() === 'slow' ? 3000 : 150);
  if (getScenario() === 'error') return fail('E500', '서버 오류예요 (error 시나리오).', 500);
  return undefined;
};
