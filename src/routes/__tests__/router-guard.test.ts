// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import type { LoginData, MemberType } from '@/types';
import { showAlert } from '@/composable/utils/alertUtil';

vi.mock('@/composable/actions/useAuth', () => ({
  actionVerifyToken: vi.fn(async () => ({ code: '0000' })),
  actionRefreshToken: vi.fn(),
}));
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo; // jsdom에 없음 (라우터 scrollBehavior)
vi.mock('@/composable/utils/alertUtil', () => ({ showAlert: vi.fn() }));

const { default: router } = await import('../index');

const loginAs = (memberType: MemberType) =>
  useAuthStore().setLogin({ accessToken: 'a', refreshToken: 'r', user: { userId: 'x', memberType } } as LoginData);

describe('라우터 가드 (샘플 경로로 옮긴 뒤)', () => {
  beforeEach(async () => {
    setActivePinia(createPinia());
    await router.push(Path.lab.home);
  });

  it('로그인 없이 공고 등록으로 가면 로그인 화면으로, redirect에 원래 주소', async () => {
    await router.push(`${Path.job.regist}?jobId=3`);
    const { path, query } = router.currentRoute.value;
    expect(path).toBe(Path.auth.login);
    expect(query.redirect).toBe(`${Path.job.regist}?jobId=3`);
  });

  it('기업 홈은 기업 회원 전용, 로그인 전 기업 화면은 guestOnly', () => {
    expect(router.resolve(Path.biz.home).meta).toMatchObject({ requiresAuth: true, companyOnly: true });
    expect(router.resolve(Path.biz.guest).meta.guestOnly).toBe(true);
    expect(router.resolve(Path.auth.login).meta.requiresAuth).toBeFalsy();
    expect(router.resolve(Path.job.regist).meta).toMatchObject({ requiresAuth: true, companyOnly: true });
  });

  it('로그인 없이 기업 홈으로 가면 기업 홈 샘플의 로그인 전 화면으로', async () => {
    await router.push(Path.biz.home);
    const { path, query } = router.currentRoute.value;
    expect(path).toBe(Path.biz.guest);
    expect(query.redirect).toBe(Path.biz.home);
  });

  it('개인 회원이 기업 홈에 가면 알림 후 기업 홈 샘플의 로그인 전 화면에 머문다', async () => {
    vi.mocked(showAlert).mockClear();
    loginAs('PERSON');
    await router.push(Path.biz.home);
    expect(router.currentRoute.value.path).toBe(Path.biz.guest);
    expect(showAlert).toHaveBeenCalledTimes(1);
  });

  it('개인 회원이 공고 등록에 가면 알림 후 채용 공고 샘플 메인으로', async () => {
    vi.mocked(showAlert).mockClear();
    loginAs('PERSON');
    await router.push(Path.job.regist);
    expect(router.currentRoute.value.path).toBe(Path.main);
    expect(showAlert).toHaveBeenCalledTimes(1);
  });

  it('기업 회원은 공고 등록·기업 홈에 들어가고, 로그인 전 기업 화면에 오면 기업 홈으로', async () => {
    loginAs('COMPANY');
    await router.push(Path.job.regist);
    expect(router.currentRoute.value.path).toBe(Path.job.regist);
    await router.push(Path.biz.guest);
    expect(router.currentRoute.value.path).toBe(Path.biz.home);
  });

  it('예전 주소는 쿼리를 유지한 채 새 주소로 보낸다', async () => {
    await router.push('/job/detail?jobId=7');
    expect(router.currentRoute.value.path).toBe(Path.job.detail);
    expect(router.currentRoute.value.query.jobId).toBe('7');
  });

  it('하나였던 ATS 샘플 주소(/samples/ats/...)도 새 주소로 보낸다', async () => {
    await router.push('/samples/ats/job/detail?jobId=8');
    expect(router.currentRoute.value.path).toBe(Path.job.detail);
    expect(router.currentRoute.value.query.jobId).toBe('8');
    await router.push('/samples/ats/biz');
    expect(router.currentRoute.value.path).toBe(Path.biz.guest);
  });

  it('둘로 나뉘었던 채용 공고 샘플의 메인·로그인 주소는 합친 샘플 주소로 보낸다', async () => {
    await router.push('/samples/jobs/login?redirect=x');
    expect(router.currentRoute.value.path).toBe(Path.auth.login);
    expect(router.currentRoute.value.query.redirect).toBe('x');
    await router.push('/samples/jobs');
    expect(router.currentRoute.value.path).toBe(Path.main);
  });

  it('샘플 목록 화면은 없다: /samples는 샘플 메인이다', () => {
    expect(router.resolve('/samples').name).toBe('Main');
  });

  it('샘플 안의 없는 주소는 샘플 레이아웃 404, 나머지는 연습장 404', () => {
    ['/samples/nope', `${Path.biz.guest}/nope`, '/samples/jobs/nope'].forEach(path => {
      const inSample = router.resolve(path);
      expect(inSample.name).toBe('SampleNotFound');
      expect(inSample.meta.lab).toBeUndefined();
    });
    expect(router.resolve('/nope').meta.lab).toBe('page');
  });
});
