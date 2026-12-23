/*
 * V-B 로그인 후 돌아갈 주소 처리 (연습장 데모용 순수 로직)
 * 세 방식을 같은 입력으로 비교한다
 *  - originalFirst: 원본 첫 구현. 돌아갈 주소가 있으면 그대로 따라가고, 로그인 전 화면을 막는 가드가 없다
 *  - originalFixed: 원본 수정 후. 돌아갈 주소가 로그인 전 화면이면 무시하고 회원 유형별 홈으로. 가드도 추가
 *  - current: 이 연습장의 현재 구현. 앱 안 경로(/로 시작, //는 제외)만 따라가고, 로그인 전 화면(guestOnly)은 가드가 돌려보낸다
 * 주소는 데모용 가짜 경로다
 */

export const PAGES = {
  MAIN: '/',
  LOGIN: '/login',
  GUEST: '/company', // 로그인 전 기업 소개 화면 (guestOnly)
  COMPANY_HOME: '/company/home',
  PERSONAL_HOME: '/home',
};

export type RedirectWay = 'originalFirst' | 'originalFixed' | 'current';
export type DemoMemberType = 'company' | 'personal';

const GUEST_ONLY = [PAGES.GUEST];

const pathOf = (target: unknown) => String(target).split(/[?#]/)[0];

export const isExternal = (target: unknown): boolean => typeof target === 'string' && /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(target);

// 현재 구현과 같은 규칙: 앱 안의 경로만 허용, 아니면 메인
export const safeRedirect = (value: unknown): string => (typeof value === 'string' && /^\/(?!\/)/.test(value) ? value : PAGES.MAIN);

export const homeFor = (memberType: DemoMemberType) => (memberType === 'company' ? PAGES.COMPANY_HOME : PAGES.PERSONAL_HOME);

/**
 * 로그인 상태로 guestOnly 화면에 들어올 때 가드가 보내는 곳. 가드가 없으면 null(그대로 보여 줌)
 */
export const guestGuard = (way: RedirectWay, path: string, memberType: DemoMemberType): string | null => {
  if (!GUEST_ONLY.includes(pathOf(path))) return null;
  if (way === 'originalFirst') return null;
  // 원본 수정 후: 개인 회원은 개인 홈, 그 외는 기업 홈
  if (way === 'originalFixed') return homeFor(memberType);
  // 현재: 기업 회원만 기업 홈으로 보내고, 개인 회원은 이 화면에 그대로 둔다 (샘플 밖으로 보내지 않음)
  return memberType === 'company' ? PAGES.COMPANY_HOME : null;
};

/**
 * 로그인 직후 어디로 가는가
 * input.from: 로그인한 화면
 */
export const resolveAfterLogin = (
  way: RedirectWay,
  { memberType, redirect, from = PAGES.LOGIN }: { memberType: DemoMemberType; redirect?: string; from?: string },
): { path: string; external: boolean; steps: string[] } => {
  const steps: string[] = [];
  let target: string;

  if (way === 'current') {
    if (redirect) {
      target = safeRedirect(redirect);
      steps.push(target === redirect ? `돌아갈 주소 ${redirect}로 이동` : `앱 밖 주소라 무시하고 메인으로 (${redirect})`);
    } else {
      target = pathOf(from) === PAGES.GUEST && memberType === 'company' ? PAGES.COMPANY_HOME : PAGES.MAIN;
      steps.push(`돌아갈 주소가 없어 ${target}로`);
    }
  } else {
    const ignoreGuest = way === 'originalFixed' && redirect && GUEST_ONLY.includes(pathOf(redirect));
    if (redirect && redirect !== '/' && !ignoreGuest) {
      if (/^http/i.test(redirect)) {
        // 원본 코드에는 http로 시작하는 주소를 페이지 이동으로 그대로 따라가는 분기가 있었다
        steps.push(`외부 주소로 페이지 이동 (${redirect})`);
        return { path: redirect, external: true, steps };
      }
      target = redirect;
      steps.push(`돌아갈 주소 ${redirect}로 이동`);
    } else {
      if (ignoreGuest) steps.push('돌아갈 주소가 로그인 전 화면이라 무시');
      target = homeFor(memberType);
      steps.push(`회원 유형별 홈 ${target}로`);
    }
  }

  const guarded = guestGuard(way, target, memberType);
  if (guarded && guarded !== pathOf(target)) {
    steps.push(`가드: 로그인 상태라 로그인 전 화면 대신 ${guarded}로`);
    target = guarded;
  }
  return { path: target, external: false, steps };
};

/**
 * 도착한 곳에 대한 판정 (데모 표시용)
 */
export const judge = (
  { path, external }: { path: string; external: boolean },
  { way, memberType }: { way: RedirectWay; memberType: DemoMemberType },
): { bad: boolean; text: string } => {
  if (external) return { bad: true, text: '다른 사이트로 나감 (열린 리다이렉트)' };
  if (isExternal(path)) return { bad: true, text: '앱 안 경로가 아닌 주소를 라우터에 넘김 (결과는 라우터에 달림, 추측)' };
  const p = pathOf(path);
  if (p === PAGES.GUEST) {
    // 현재 구현은 개인 회원을 기업 소개 화면에 그대로 둔다 (그 화면이 개인 회원에게는 로그인 전 화면이 아님)
    if (way === 'current' && memberType === 'personal') return { bad: false, text: '개인 회원은 기업 소개 화면에 그대로 둠 (의도)' };
    return { bad: true, text: '로그인했는데 로그인 전 화면이 다시 보임' };
  }
  if (p === PAGES.LOGIN) return { bad: true, text: '로그인했는데 로그인 화면이 다시 보임' };
  return { bad: false, text: '정상' };
};
