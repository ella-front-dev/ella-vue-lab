/*
 * 기업 홈 버튼이 이동할 곳. 로직은 페이지 이름(TARGET)만 정하고, 주소는 여기서 찾는다
 * 아직 만들지 않은 화면은 주소를 null로 둔다 → 화면은 그 버튼·링크를 그리지 않는다(hasTarget) (⚠️ 라우트 미정)
 */
import Path from '@/paths/routingPath.js';

export const TARGET = {
  JOB_REGIST: 'jobRegist',
  JOB_REPOST: 'jobRepost',
  JOB_DRAFT: 'jobDraft',
  JOB_MANAGE_ING: 'jobManageIng',
  JOB_MANAGE_WAIT: 'jobManageWait',
  JOB_EDIT_PAYMENT: 'jobEditPayment',
  APPLICANT_LIST: 'applicantList',
  APPLICANT_UNREAD: 'applicantUnread',
  TALENT_MANAGE: 'talentManage',
  PRODUCT_GUIDE: 'productGuide',
  JOB_PASS_MANAGE: 'jobPassManage',
  COUPON_MANAGE: 'couponManage',
  LICENSE_POPUP: 'licensePopup', // ⚠️ 등록 팝업 화면 미수신
};

export const TARGET_PATH = {
  [TARGET.JOB_REGIST]: Path.job.regist,
  [TARGET.JOB_REPOST]: null,
  [TARGET.JOB_DRAFT]: null,
  [TARGET.JOB_MANAGE_ING]: null,
  [TARGET.JOB_MANAGE_WAIT]: null,
  [TARGET.JOB_EDIT_PAYMENT]: null,
  [TARGET.APPLICANT_LIST]: null,
  [TARGET.APPLICANT_UNREAD]: null,
  [TARGET.TALENT_MANAGE]: null,
  [TARGET.PRODUCT_GUIDE]: null,
  [TARGET.JOB_PASS_MANAGE]: null,
  [TARGET.COUPON_MANAGE]: null,
  [TARGET.LICENSE_POPUP]: null,
};

// 페이지 이름 → 주소. 아직 없는 화면이면 null
export const pathOf = target => TARGET_PATH[target] ?? null;

// 갈 화면이 있는지. 없으면 화면은 버튼을 그리지 않는다 (누르면 아무 일도 없는 버튼을 두지 않는다)
export const hasTarget = target => !!pathOf(target);

// 버튼 이동: newWindow면 새 창. 없는 화면이면 아무것도 하지 않는다(버튼이 그려지지 않으므로 오지 않음)
export const goTarget = (router, target, newWindow = false) => {
  const path = pathOf(target);
  if (!path) return undefined;
  if (newWindow) window.open(router.resolve(path).href, '_blank', 'noopener');
  else router.push(path);
  return undefined;
};

// 목록 항목(li)을 누를 수 있게 하는 속성. 갈 화면이 없으면 빈 객체라 그냥 글자로 보인다
export const targetAttrs = (router, target) =>
  hasTarget(target)
    ? { tabindex: 0, class: 'is-link', onClick: () => goTarget(router, target), onKeydown: e => e.key === 'Enter' && goTarget(router, target) }
    : {};
