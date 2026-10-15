/*
 * 기업 홈 버튼이 이동할 곳. 로직은 페이지 이름(TARGET)만 정하고, 주소는 여기서 찾는다
 * 아직 만들지 않은 화면은 주소를 null로 둔다 → 화면에서 "준비 중" 알림 (⚠️ 라우트 미정)
 */
import Path from '@/paths/routingPath.js';
import { showPreparing } from '@/composable/utils/alertUtil.js';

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
  RESUME_DETAIL: 'resumeDetail',
  PRODUCT_GUIDE: 'productGuide',
  JOB_PASS_MANAGE: 'jobPassManage',
  COUPON_MANAGE: 'couponManage',
  LICENSE_POPUP: 'licensePopup', // ⚠️ 등록 팝업 화면 미수신
  BIZ_HOME: 'bizHome',
  LOGIN: 'login',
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
  [TARGET.RESUME_DETAIL]: null,
  [TARGET.PRODUCT_GUIDE]: null,
  [TARGET.JOB_PASS_MANAGE]: null,
  [TARGET.COUPON_MANAGE]: null,
  [TARGET.LICENSE_POPUP]: null,
  [TARGET.BIZ_HOME]: Path.biz.home,
  [TARGET.LOGIN]: Path.auth.login,
};

// 페이지 이름 → 주소. 아직 없는 화면이면 null
export const pathOf = target => TARGET_PATH[target] ?? null;

// 버튼 이동: 없는 화면이면 "준비 중" 알림, newWindow면 새 창
export const goTarget = (router, target, newWindow = false) => {
  const path = pathOf(target);
  if (!path) return showPreparing();
  if (newWindow) window.open(router.resolve(path).href, '_blank', 'noopener');
  else router.push(path);
  return undefined;
};
