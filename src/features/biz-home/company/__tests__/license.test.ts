import { describe, expect, it } from 'vitest';
import type { LicenseInfo, LicenseStatus } from '@/types';
import { getLicenseBanner } from '../license';

describe('영업허가증 상태 판단', () => {
  it('L1 인증 대기 → 버튼 비활성', () => {
    expect(getLicenseBanner({ status: 'PENDING' })!.button!.disabled).toBe(true);
  });

  it('L2 인증 거절 + 사유 60자 → 사유 50자 말줄임', () => {
    const banner = getLicenseBanner({ status: 'REJECTED', reason: '가'.repeat(60) })!;
    expect(banner.desc).toBe(`${'가'.repeat(50)}…`);
    expect(banner.button!.disabled).toBe(false);
  });

  it('사유가 잘렸을 때만 전체 사유를 따로 준다', () => {
    expect(getLicenseBanner({ status: 'REJECTED', reason: '가'.repeat(60) })!.descFull).toBe('가'.repeat(60));
    expect(getLicenseBanner({ status: 'REJECTED', reason: '가'.repeat(50) })!.descFull).toBeUndefined();
    expect(getLicenseBanner({ status: 'PENDING' })!.descFull).toBeUndefined();
  });

  it('L3 인증 완료 → 배너 노출, 완료 상태, 버튼 없음(가정)', () => {
    const banner = getLicenseBanner({ status: 'APPROVED' })!;
    expect(banner.status).toBe('APPROVED');
    expect(banner.button).toBeUndefined();
  });

  it.each<LicenseStatus>(['REQUESTED', 'CANCELED'])('%s → 버튼 활성', status => {
    expect(getLicenseBanner({ status, reason: '사유' })!.button!.disabled).toBe(false);
  });

  it.each<[LicenseInfo | null]>([[{ status: 'NOT_TARGET' }], [null]])('대상 아님·이력 없음 → null', license => {
    expect(getLicenseBanner(license)).toBeNull();
  });
});
