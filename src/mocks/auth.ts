import { USERS } from '@/mocks/db';
import { fail, getScenario } from '@/mocks/scenario';
import type { MockUser } from '@/mocks/db';

// 통과하면 { user }, 아니면 { response }
export type AuthResult = { user: MockUser; response?: undefined } | { user?: undefined; response: Response };

/*
 * MSW 토큰 처리
 * 토큰 모양: 액세스 `access.{userId}.{발급시각}`, 리프레시 `refresh.{userId}.{발급시각}`
 * 액세스 토큰 만료 (하나라도 맞으면)
 *  - 발급 후 localStorage.mswTokenTtl 초가 지남 (기본 3600초)
 *  - 발급 시각이 localStorage.mswExpireBefore보다 이름 → __mock.expire()가 지금 시각을 넣는다
 * 리프레시 토큰은 __mock.expire({ refresh: true })로만 만료된다
 * 로그아웃한 토큰은 localStorage.mswRevoked에 넣어 다시 쓰지 못하게 한다
 */
const ttlMs = () => Number(localStorage.getItem('mswTokenTtl') || 3600) * 1000;
const expireBefore = (key: string) => Number(localStorage.getItem(key) || 0);
const revokedTokens = () => JSON.parse(localStorage.getItem('mswRevoked') || '[]');

export const issueTokens = (userId: string, refreshToken?: string) => ({
  accessToken: `access.${userId}.${Date.now()}`,
  refreshToken: refreshToken ?? `refresh.${userId}.${Date.now()}`,
});

export const revoke = (...tokens: (string | undefined)[]) => {
  const list = [...revokedTokens(), ...tokens.filter(Boolean)].slice(-50);
  localStorage.setItem('mswRevoked', JSON.stringify(list));
};

// { state: 'valid' | 'expired' | 'invalid', user }
export const inspectToken = (
  token: string | undefined,
  kind: 'access' | 'refresh' = 'access',
): { state: 'valid' | 'expired' | 'invalid'; user?: MockUser } => {
  const [prefix, userId, issuedAt] = `${token ?? ''}`.split('.');
  const user = USERS.find(u => u.userId === userId);
  if (prefix !== kind || !user || !issuedAt || revokedTokens().includes(token as string)) return { state: 'invalid' };

  const issued = Number(issuedAt);
  const expired = kind === 'access'
    ? Date.now() - issued > ttlMs() || issued < expireBefore('mswExpireBefore')
    : issued < expireBefore('mswRefreshExpireBefore');
  return { state: expired ? 'expired' : 'valid', user };
};

const bearer = (request: Request) => (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/, '');

/*
 * 로그인이 필요한 API 앞에서 부른다. 통과하면 { user }, 아니면 { response }
 * 실패 응답: HTTP 401 + code AUTH002(만료) 또는 AUTH001(없음·무효)
 */
export const authenticate = (request: Request): AuthResult => {
  if (getScenario() === 'forbidden') {
    return { response: fail('E403', '권한이 없어요 (forbidden 시나리오).', 403) };
  }
  const { state, user } = inspectToken(bearer(request));
  if (state === 'valid') return { user: user as MockUser };
  if (state === 'expired') return { response: fail('AUTH002', '로그인 정보가 만료되었어요.', 401) };
  return { response: fail('AUTH001', '로그인 정보가 없거나 올바르지 않아요.', 401) };
};

// 로그인 + 기업 회원 확인. 통과하면 { user }, 아니면 { response }
export const requireCompany = (request: Request): AuthResult => {
  const auth = authenticate(request);
  if (auth.response) return auth;
  if (auth.user.memberType !== 'COMPANY') return { response: fail('E403', '기업 회원만 할 수 있어요.') };
  return auth;
};
