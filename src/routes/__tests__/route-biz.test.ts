import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import type { LoginData } from '@/types';
import { guestRedirect, routeBiz } from '../route-biz';

describe('로그인 전 기업 화면 라우트', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('기업 회원은 기업 홈으로 보낸다', () => {
    useAuthStore().setLogin({ accessToken: 'a', refreshToken: 'r', user: { userId: 'x', memberType: 'COMPANY' } } as LoginData);
    expect(guestRedirect()).toBe(Path.biz.home);
  });

  it('개인 회원은 로그인 전 기업 화면에 그대로 둔다 (기업 홈 샘플 안에 머문다)', () => {
    useAuthStore().setLogin({ accessToken: 'a', refreshToken: 'r', user: { userId: 'x', memberType: 'PERSON' } } as LoginData);
    expect(guestRedirect()).toBe(Path.biz.guest);
  });

  it('소개 화면은 로그인 없이 열리는 guestOnly이고 기업 홈은 기업 회원만 연다', () => {
    const guest = routeBiz.find(r => r.path === Path.biz.guest)!;
    const home = routeBiz.find(r => r.path === Path.biz.home)!;
    expect(guest.meta!.guestOnly).toBe(true);
    expect(guest.meta!.requiresAuth).toBeFalsy();
    expect(home.meta).toMatchObject({ requiresAuth: true, companyOnly: true });
  });
});
