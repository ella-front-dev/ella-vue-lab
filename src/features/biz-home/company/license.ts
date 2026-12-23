// 영업허가증 상태 → 배너 (명세 §4)
import { LICENSE, TEXT_LIMIT } from '@/features/biz-home/shared/config';
import { BANNER_MSG } from '@/features/biz-home/shared/messages';
import { TARGET, type Target } from '@/features/biz-home/shared/targets';
import { truncate } from '@/features/biz-home/shared/text';
import type { LicenseInfo, LicenseStatus } from '@/types';

// 영업허가증(LicenseInfo) 타입은 src/types에 있다. 기존 import 경로도 쓸 수 있게 다시 내보낸다
export type { LicenseInfo };

export interface LicenseBanner {
  key: 'license';
  status: LicenseStatus;
  tag: string;
  title: string;
  desc?: string;
  descFull?: string;
  button?: { label: string; disabled: boolean; target: Target; newWindow: boolean };
}

// 사유를 보여 주는 상태
const WITH_REASON: LicenseStatus[] = ['REJECTED', 'CANCELED'];

/**
 * 등록 대상이 아니거나 이력이 없으면 null
 */
export const getLicenseBanner = (license: LicenseInfo | null | undefined): LicenseBanner | null => {
  // 상태별 문구가 없으면(NOT_TARGET·모르는 값) 배너 없음. tag·button 키는 상태 이름과 겹치지 않는다
  const text = BANNER_MSG.license[license?.status as Exclude<LicenseStatus, 'NOT_TARGET'>] as { title: string; desc?: string } | undefined;
  if (!text || !license) return null;

  const { status } = license;
  const reason = WITH_REASON.includes(status) ? (license.reason ?? '') : null;
  const desc = reason === null ? text.desc : truncate(reason, TEXT_LIMIT.reason);
  // 잘렸을 때만 전체 사유를 따로 준다 (화면이 말풍선으로 보여 준다)
  const descFull = reason !== null && Array.from(reason).length > TEXT_LIMIT.reason ? reason : undefined;
  const hasButton = status !== 'APPROVED' || LICENSE.showButtonWhenApproved;

  return {
    key: 'license',
    status,
    tag: BANNER_MSG.license.tag,
    title: text.title,
    desc,
    descFull,
    button: hasButton
      ? { label: BANNER_MSG.license.button, disabled: status === 'PENDING', target: TARGET.LICENSE_POPUP, newWindow: false }
      : undefined,
  };
};
