import { describe, expect, it } from 'vitest';
import { guardNavigation } from '../navGuard.js';

describe('메뉴 로그인 가드', () => {
  it('G1 미로그인 + 기업 메뉴 → 로그인 화면, 원래 주소 유지', () => {
    const result = guardNavigation({ from: 'BIZ_GNB', service: 'BIZ', url: '/biz/jobs' }, false);
    expect(result).toEqual({ type: 'LOGIN_REDIRECT', url: '/auth/login', returnUrl: '/biz/jobs' });
  });

  it('G2 미로그인 + 메인 헤더 개인 하위 메뉴 → 로그인할지 확인', () => {
    const result = guardNavigation({ from: 'MAIN_HEADER', service: 'PERSONAL', url: '/my/resume' }, false);
    expect(result.type).toBe('CONFIRM_LOGIN');
    expect(result.message).toBe('로그인 후 이용할 수 있어요. 로그인하러 갈까요?');
  });

  it('G3 미로그인 + 메인 헤더 기업 서비스 홈 → 그대로 이동', () => {
    const result = guardNavigation({ from: 'MAIN_HEADER', service: 'BIZ', isHome: true, url: '/biz/home' }, false);
    expect(result).toEqual({ type: 'NAVIGATE', url: '/biz/home' });
  });

  it('미로그인 + 메인 헤더 기업 하위 메뉴 → 로그인할지 확인', () => {
    expect(guardNavigation({ from: 'MAIN_HEADER', service: 'BIZ', url: '/biz/jobs' }, false).type).toBe('CONFIRM_LOGIN');
  });

  it('로그인 상태 → 그대로 이동', () => {
    expect(guardNavigation({ from: 'BIZ_GNB', service: 'BIZ', url: '/biz/jobs' }, true).type).toBe('NAVIGATE');
  });
});
