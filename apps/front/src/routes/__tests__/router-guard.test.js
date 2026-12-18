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

  it('예전 주소는 쿼리를 유지한 채 새 주소로 보낸다', async () => {
    await router.push('/job/detail?jobId=7');
    expect(router.currentRoute.value.path).toBe(Path.job.detail);
    expect(router.currentRoute.value.query.jobId).toBe('7');
  });

  it('샘플 안의 없는 주소는 샘플 레이아웃 404, 나머지는 연습장 404', () => {
    const inSample = router.resolve(`${Path.main}/nope`);
    expect(inSample.name).toBe('SampleNotFound');
    expect(inSample.meta.lab).toBeUndefined();
    expect(router.resolve('/nope').meta.lab).toBe('page');
  });
});
