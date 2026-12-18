// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import Path from '@/paths/routingPath.js';

vi.mock('@/composable/actions/useAuth.js', () => ({
  actionVerifyToken: vi.fn(async () => ({ code: '0000' })),
  actionRefreshToken: vi.fn(),
}));
window.scrollTo = vi.fn(); // jsdom에 없음 (라우터 scrollBehavior)
vi.mock('@/composable/utils/alertUtil.js', () => ({ showAlert: vi.fn() }));

const { default: router } = await import('../index.js');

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
  });

  it('로그인 없이 기업 홈으로 가면 기업 홈 샘플의 로그인 전 화면으로', async () => {
    await router.push(Path.biz.home);
    const { path, query } = router.currentRoute.value;
    expect(path).toBe(Path.biz.guest);
    expect(query.redirect).toBe(Path.biz.home);
  });

  it('예전 주소는 쿼리를 유지한 채 새 주소로 보낸다', async () => {
    await router.push('/job/detail?jobId=7');
    expect(router.currentRoute.value.path).toBe(Path.job.detail);
    expect(router.currentRoute.value.query.jobId).toBe('7');
  });

  it('하나였던 ATS 샘플 주소(/samples/ats/...)도 나뉜 샘플 주소로 보낸다', async () => {
    await router.push('/samples/ats/job/detail?jobId=8');
    expect(router.currentRoute.value.path).toBe(Path.job.detail);
    expect(router.currentRoute.value.query.jobId).toBe('8');
    await router.push('/samples/ats/biz');
    expect(router.currentRoute.value.path).toBe(Path.biz.guest);
  });

  it('샘플 안의 없는 주소는 샘플 레이아웃 404, 나머지는 연습장 404', () => {
    [Path.main, Path.biz.guest].forEach(root => {
      const inSample = router.resolve(`${root}/nope`);
      expect(inSample.name.startsWith('SampleNotFound')).toBe(true);
      expect(inSample.meta.lab).toBeUndefined();
    });
    expect(router.resolve('/nope').meta.lab).toBe('page');
  });
});
