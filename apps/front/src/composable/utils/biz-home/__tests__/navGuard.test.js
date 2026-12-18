import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guardNavigation, goMenu } from '../navGuard.js';
import { TARGET } from '../targets.js';
import { showAlert, showPreparing } from '@/composable/utils/alertUtil.js';
import Path from '@/paths/routingPath.js';

vi.mock('@/composable/utils/alertUtil.js', () => ({ showAlert: vi.fn(), showPreparing: vi.fn() }));

describe('메뉴 로그인 가드', () => {
  it('G1 미로그인 + 기업 메뉴 → 로그인 화면, 원래 주소 유지', () => {
    const result = guardNavigation({ from: 'BIZ_GNB', service: 'BIZ', url: '/biz/jobs' }, false);
    expect(result).toEqual({ type: 'LOGIN_REDIRECT', url: Path.auth.login, returnUrl: '/biz/jobs' });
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

describe('메뉴 이동 (goMenu)', () => {
  const router = { push: vi.fn() };
  const bizMenu = target => ({ from: 'BIZ_GNB', service: 'BIZ', target });

  beforeEach(() => vi.clearAllMocks());

  it('로그인 상태 + 화면 있음 → 이동', async () => {
    await goMenu(router, bizMenu(TARGET.BIZ_HOME), true);
    expect(router.push).toHaveBeenCalledWith(Path.biz.home);
  });

  it('미로그인 + 기업 메뉴 → 로그인 화면, redirect에 원래 주소', async () => {
    await goMenu(router, bizMenu(TARGET.BIZ_HOME), false);
    expect(router.push).toHaveBeenCalledWith({ path: Path.auth.login, query: { redirect: Path.biz.home } });
  });

  it('없는 화면 → 로그인 여부와 상관없이 준비 중', async () => {
    await goMenu(router, bizMenu(TARGET.JOB_MANAGE_ING), true);
    await goMenu(router, bizMenu(TARGET.JOB_MANAGE_ING), false);
    expect(showPreparing).toHaveBeenCalledTimes(2);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('메인 헤더 미로그인 → 확인하면 로그인 화면', async () => {
    showAlert.mockResolvedValue(true);
    await goMenu(router, { from: 'MAIN_HEADER', service: 'BIZ', target: TARGET.JOB_REGIST }, false);
    expect(showAlert.mock.calls[0][0].contents).toEqual(['로그인 후 이용할 수 있어요. 로그인하러 갈까요?']);
    expect(router.push).toHaveBeenCalledWith(Path.auth.login);
  });

  it('메인 헤더 미로그인 → 취소하면 이동 안 함', async () => {
    showAlert.mockResolvedValue(false);
    await goMenu(router, { from: 'MAIN_HEADER', service: 'BIZ', target: TARGET.JOB_REGIST }, false);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('메인 헤더 미로그인 + 기업 서비스 홈 → 확인 없이 이동', async () => {
    await goMenu(router, { from: 'MAIN_HEADER', service: 'BIZ', isHome: true, target: TARGET.BIZ_HOME }, false);
    expect(showAlert).not.toHaveBeenCalled();
    expect(router.push).toHaveBeenCalledWith(Path.biz.home);
  });
});
