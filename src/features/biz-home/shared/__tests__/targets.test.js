import { describe, expect, it } from 'vitest';
import Path from '@/paths/routingPath.js';
import { hasTarget, TARGET, TARGET_PATH, targetAttrs } from '../targets.js';

describe('이동할 화면 (targets)', () => {
  it('주소가 있는 화면만 hasTarget이 true', () => {
    expect(hasTarget(TARGET.JOB_REGIST)).toBe(true);
    expect(hasTarget(TARGET.JOB_MANAGE_ING)).toBe(true);
    expect(hasTarget(TARGET.APPLICANT_LIST)).toBe(false);
    expect(hasTarget('없는 이름')).toBe(false);
    expect(hasTarget(undefined)).toBe(false);
  });

  it('targetAttrs: 갈 화면이 있으면 router-link의 to, 없으면 빈 객체', () => {
    expect(targetAttrs(TARGET.JOB_REGIST)).toEqual({ to: Path.job.regist });
    expect(targetAttrs(TARGET.COUPON_MANAGE)).toEqual({});
  });

  it('TARGET 값은 모두 TARGET_PATH에 자리가 있다 (빠지면 항상 글자로만 보임)', () => {
    Object.values(TARGET).forEach(t => expect(t in TARGET_PATH).toBe(true));
  });
});
