// 메뉴 로그인 가드 (명세 §10)
import { MSG } from './messages.js';
import { pathOf, TARGET } from './targets.js';
import { showAlert, showPreparing } from '@/composable/utils/alertUtil.js';

/**
 * @typedef {Object} MenuTarget
 * @property {'BIZ_GNB'|'MAIN_HEADER'} from 기업 서비스 메뉴 / 메인(개인) 헤더 "회원 서비스"
 * @property {'PERSONAL'|'BIZ'} service
 * @property {boolean} [isHome] 서비스 홈인지 (하위 메뉴가 아님)
 * @property {string} url 가려는 주소
 */

/**
 * NAVIGATE: 바로 이동
 * LOGIN_REDIRECT: 로그인 화면으로, 로그인 후 returnUrl로 돌아온다
 * CONFIRM_LOGIN: 로그인할지 물어보고(message) 확인하면 url로
 * @param {MenuTarget} target
 * @param {boolean} isLoggedIn
 * @returns {{ type: 'NAVIGATE'|'LOGIN_REDIRECT'|'CONFIRM_LOGIN', url: string, returnUrl?: string, message?: string }}
 */
export const guardNavigation = (target, isLoggedIn) => {
  if (isLoggedIn) return { type: 'NAVIGATE', url: target.url };

  const loginUrl = pathOf(TARGET.LOGIN);
  if (target.from === 'BIZ_GNB') return { type: 'LOGIN_REDIRECT', url: loginUrl, returnUrl: target.url };

  // 메인 헤더: 기업 서비스 홈은 로그인 전 화면으로 그냥 이동
  if (target.service === 'BIZ' && target.isHome) return { type: 'NAVIGATE', url: target.url };
  return { type: 'CONFIRM_LOGIN', url: loginUrl, message: MSG.loginConfirm };
};

/**
 * 메뉴 클릭 처리. 가려는 화면이 아직 없으면 로그인 여부와 상관없이 "준비 중" 알림
 * (로그인 후 돌아갈 화면이 없으므로). 있으면 guardNavigation 결과대로 움직인다
 * @param {import('vue-router').Router} router
 * @param {{ from: MenuTarget['from'], service: MenuTarget['service'], isHome?: boolean, target: string }} menu target은 targets.js의 TARGET 값
 * @param {boolean} isLoggedIn
 */
export const goMenu = async (router, menu, isLoggedIn) => {
  const url = pathOf(menu.target);
  if (!url) return showPreparing();

  const result = guardNavigation({ from: menu.from, service: menu.service, isHome: menu.isHome, url }, isLoggedIn);
  if (result.type === 'NAVIGATE') return router.push(result.url);
  if (result.type === 'LOGIN_REDIRECT') return router.push({ path: result.url, query: { redirect: result.returnUrl } });

  const ok = await showAlert({ type: 'confirm', contents: [result.message], confirmText: '로그인' });
  return ok ? router.push(result.url) : undefined;
};
