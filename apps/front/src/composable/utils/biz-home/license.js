// 영업허가증 상태 → 배너 (명세 §4)
import { LICENSE, TEXT_LIMIT } from './config.js';
import { BANNER_MSG } from './messages.js';
import { TARGET } from './targets.js';
import { truncate } from './text.js';

/**
 * @typedef {Object} LicenseInfo
 * @property {'REQUESTED'|'PENDING'|'REJECTED'|'APPROVED'|'CANCELED'|'NOT_TARGET'} status
 * @property {string} [reason] 거절·취소 사유
 */

// 사유를 보여 주는 상태
const WITH_REASON = ['REJECTED', 'CANCELED'];

/**
 * @param {LicenseInfo|null} license
 * @returns {{ key: 'license', status: string, tag: string, title: string, desc?: string,
 *   button?: { label: string, disabled: boolean, target: string, newWindow: boolean } } | null}
 *   등록 대상이 아니거나 이력이 없으면 null
 */
export const getLicenseBanner = license => {
  const text = BANNER_MSG.license[license?.status];
  if (!text) return null;

  const { status } = license;
  const desc = WITH_REASON.includes(status) ? truncate(license.reason ?? '', TEXT_LIMIT.reason) : text.desc;
  const hasButton = status !== 'APPROVED' || LICENSE.showButtonWhenApproved;

  return {
    key: 'license',
    status,
    tag: BANNER_MSG.license.tag,
    title: text.title,
    desc,
    button: hasButton
      ? { label: BANNER_MSG.license.button, disabled: status === 'PENDING', target: TARGET.LICENSE_POPUP, newWindow: false }
      : undefined,
  };
};
