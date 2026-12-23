import { setupWorker } from 'msw/browser';
import { authHandlers } from '@/mocks/handlers/auth';
import { jobHandlers } from '@/mocks/handlers/job';
import { bizHandlers } from '@/mocks/handlers/biz';
import { boardHandlers } from '@/mocks/handlers/board';
import { resetDb } from '@/mocks/db';
import { SCENARIOS } from '@/mocks/scenario';
import { BIZ_CASES } from '@/mocks/bizCase';

/*
 * 개발 모드에서만 켜는 MSW. 브라우저 콘솔에서 쓰는 도구
 *  - __mock.scenario('empty')         : 시나리오 바꾸고 새로고침
 *  - __mock.expire()                  : 지금까지 받은 액세스 토큰을 만료
 *  - __mock.expire({ refresh: true }) : 리프레시 토큰까지 만료
 *  - __mock.bizCase('deposit')        : 기업 홈 상황 바꾸고 새로고침 (목록은 mocks/bizCase.ts)
 *  - __mock.reset()                   : 시나리오·기업 홈 상황·토큰·데이터를 처음 상태로
 */
// 콘솔에서 쓰는 도구 (window.__mock)
declare global {
  interface Window {
    __mock?: typeof mockTools;
  }
}

const mockTools = {
  scenario(name = 'success') {
    if (!SCENARIOS.includes(name)) return console.warn(`[msw] 시나리오: ${SCENARIOS.join(', ')}`);
    localStorage.setItem('mswScenario', name);
    location.reload();
  },
  bizCase(name = 'default') {
    if (!Object.hasOwn(BIZ_CASES, name)) return console.warn(`[msw] 기업 홈 상황: ${Object.keys(BIZ_CASES).join(', ')}`);
    localStorage.setItem('mswBizCase', name);
    location.reload();
  },
  expire({ refresh = false } = {}) {
    const now = String(Date.now());
    localStorage.setItem('mswExpireBefore', now);
    if (refresh) localStorage.setItem('mswRefreshExpireBefore', now);
  },
  reset() {
    ['mswScenario', 'mswBizCase', 'mswTokenTtl', 'mswExpireBefore', 'mswRefreshExpireBefore', 'mswRevoked'].forEach(key =>
      localStorage.removeItem(key),
    );
    resetDb();
    location.reload();
  },
};

export const startMock = async () => {
  const worker = setupWorker(...authHandlers, ...jobHandlers, ...bizHandlers, ...boardHandlers);
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  window.__mock = mockTools;
};
