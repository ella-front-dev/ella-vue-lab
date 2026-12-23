import { http } from 'msw';
import { USERS } from '@/mocks/db';
import { inspectToken, issueTokens, revoke } from '@/mocks/auth';
import { common, fail, getScenario, ok } from '@/mocks/scenario';

// 인증 서버 흉내
const P = import.meta.env.VITE_AUTH_PREFIX;
const SOCIAL_PROVIDERS = ['social-a', 'social-b', 'social-c', 'social-d'];

export const authHandlers = [
  // 시스템 상태: 앱 시작 시 호출
  http.get(`${P}/v1/system/status`, async () => {
    const blocked = await common();
    if (blocked) return blocked;
    const maintenance = getScenario() === 'maintenance';
    return ok({
      maintenance,
      message: maintenance ? '더 나은 서비스를 위해 점검 중이에요. 잠시 후 다시 이용해 주세요.' : '',
    });
  }),

  // 로그인: { userId, password }
  http.post(`${P}/v1/login`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { userId, password } = (await request.json()) as { userId?: string; password?: string };
    if (!userId || !password) return fail('E400', '아이디와 비밀번호를 입력해 주세요.');

    const user = USERS.find(u => u.userId === userId);
    if (!user || user.password !== password) return fail('LOGIN001', '아이디 또는 비밀번호가 일치하지 않아요.');
    if (user.locked) return fail('LOGIN002', '비밀번호를 5회 이상 틀려 계정이 잠겼어요.');

    return ok({
      ...issueTokens(user.userId),
      user: { userId: user.userId, userName: user.userName, memberType: user.memberType },
    });
  }),

  // 간편 로그인: { provider } → 제공자가 정해진 값이면 테스트 기업 계정으로 로그인
  http.post(`${P}/v1/login/social`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { provider } = (await request.json()) as { provider: string };
    if (!SOCIAL_PROVIDERS.includes(provider)) return fail('E400', '지원하지 않는 로그인 방식이에요.');

    // 기업 계정은 항상 있다
    const user = USERS.find(u => u.memberType === 'COMPANY')!;
    return ok({
      ...issueTokens(user.userId),
      user: { userId: user.userId, userName: user.userName, memberType: user.memberType },
    });
  }),

  // 로그아웃: 받은 토큰을 더 쓰지 못하게 한다
  http.post(`${P}/v1/logout`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { accessToken, refreshToken } = (await request.json()) as { accessToken?: string; refreshToken?: string };
    revoke(accessToken, refreshToken);
    return ok();
  }),

  // 토큰 확인: 0000 유효, AUTH002 만료, AUTH001 무효 (HTTP는 200)
  http.post(`${P}/v1/token/verify`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { accessToken } = (await request.json()) as { accessToken?: string };
    const { state } = inspectToken(accessToken);
    if (state === 'valid') return ok();
    if (state === 'expired') return fail('AUTH002', '로그인 정보가 만료되었어요.');
    return fail('AUTH001', '로그인 정보가 올바르지 않아요.');
  }),

  // 토큰 재발급: 리프레시 토큰이 유효하면 새 액세스 토큰 (리프레시 토큰은 그대로)
  http.post(`${P}/v1/token/refresh`, async ({ request }) => {
    const blocked = await common();
    if (blocked) return blocked;
    const { refreshToken } = (await request.json()) as { refreshToken?: string };
    const { state, user } = inspectToken(refreshToken, 'refresh');
    if (state !== 'valid') return fail('AUTH003', '로그인 정보를 다시 발급하지 못했어요.', 401);
    return ok(issueTokens(user!.userId, refreshToken));
  }),
];
