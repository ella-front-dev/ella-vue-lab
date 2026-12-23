import { describe, expect, it } from 'vitest';
import { PAGES, guestGuard, judge, resolveAfterLogin, safeRedirect, type DemoMemberType, type RedirectWay } from '../login-redirect';

const go = (way: RedirectWay, input: { memberType?: DemoMemberType; redirect?: string; from?: string }) => resolveAfterLogin(way, { memberType: 'company', ...input });

describe('원본 첫 구현', () => {
  it('돌아갈 주소가 로그인 전 화면이면 그대로 돌아가고 가드도 없다 (버그)', () => {
    const r = go('originalFirst', { redirect: PAGES.GUEST });
    expect(r.path).toBe(PAGES.GUEST);
    expect(judge(r, { way: 'originalFirst', memberType: 'company' }).bad).toBe(true);
  });

  it('http 주소는 페이지 이동으로 따라간다', () => {
    const r = go('originalFirst', { redirect: 'https://other.example/x' });
    expect(r.external).toBe(true);
  });
});

describe('원본 수정 후', () => {
  it('로그인 전 화면 주소는 무시하고 회원 유형별 홈으로', () => {
    expect(go('originalFixed', { redirect: PAGES.GUEST }).path).toBe(PAGES.COMPANY_HOME);
    expect(go('originalFixed', { redirect: `${PAGES.GUEST}?a=1`, memberType: 'personal' }).path).toBe(PAGES.PERSONAL_HOME);
  });

  it('다른 주소는 그대로 따라간다', () => {
    expect(go('originalFixed', { redirect: '/jobs/regist?jobId=3' }).path).toBe('/jobs/regist?jobId=3');
  });

  it('주소가 없거나 /이면 회원 유형별 홈', () => {
    expect(go('originalFixed', {}).path).toBe(PAGES.COMPANY_HOME);
    expect(go('originalFixed', { redirect: '/', memberType: 'personal' }).path).toBe(PAGES.PERSONAL_HOME);
  });
});

describe('현재 구현', () => {
  it('앱 밖 주소는 메인으로', () => {
    expect(safeRedirect('//other.example')).toBe(PAGES.MAIN);
    expect(safeRedirect('https://other.example')).toBe(PAGES.MAIN);
    expect(go('current', { redirect: 'https://other.example' })).toMatchObject({ path: PAGES.MAIN, external: false });
  });

  it('쿼리를 유지한 채 앱 안 주소로 돌아간다', () => {
    expect(go('current', { redirect: '/jobs/regist?jobId=3' }).path).toBe('/jobs/regist?jobId=3');
  });

  it('로그인 전 화면으로 돌아가면 가드가 기업 회원을 기업 홈으로 보낸다', () => {
    const r = go('current', { redirect: PAGES.GUEST });
    expect(r.path).toBe(PAGES.COMPANY_HOME);
    expect(r.steps.at(-1)).toContain('가드');
  });

  it('개인 회원은 기업 소개 화면에 그대로 둔다', () => {
    const r = go('current', { redirect: PAGES.GUEST, memberType: 'personal' });
    expect(r.path).toBe(PAGES.GUEST);
    expect(judge(r, { way: 'current', memberType: 'personal' }).bad).toBe(false);
  });

  it('주소가 없으면 기업 소개 화면에서 로그인한 기업 회원만 기업 홈', () => {
    expect(go('current', { from: PAGES.GUEST }).path).toBe(PAGES.COMPANY_HOME);
    expect(go('current', { from: PAGES.LOGIN }).path).toBe(PAGES.MAIN);
  });

  it('남은 틈: 로그인 화면 주소는 막지 않는다', () => {
    const r = go('current', { redirect: PAGES.LOGIN });
    expect(r.path).toBe(PAGES.LOGIN);
    expect(judge(r, { way: 'current', memberType: 'company' }).bad).toBe(true);
  });
});

describe('guestGuard', () => {
  it('guestOnly 화면이 아니면 관여하지 않는다', () => {
    expect(guestGuard('current', PAGES.COMPANY_HOME, 'company')).toBeNull();
    expect(guestGuard('originalFirst', PAGES.GUEST, 'company')).toBeNull();
  });
});
