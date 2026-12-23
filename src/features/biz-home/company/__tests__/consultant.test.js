import { describe, expect, it } from 'vitest';
import { resolveConsultant } from '../consultant.js';
import { daysAgo, makeJob } from '@/features/biz-home/shared/__tests__/fixtures.js';

const defaults = { name: '기본 매니저', phone: '0000-0000' };

describe('담당 컨설턴트', () => {
  it('C1 CRM 공고 2건 → 가장 최근 공고 담당자', () => {
    const jobs = [
      makeJob({ jobId: 1, channel: 'CRM', createdAt: daysAgo(10), managerName: '담당 A', managerPhone: '1' }),
      makeJob({ jobId: 2, channel: 'CRM', createdAt: daysAgo(2), managerName: '담당 B', managerPhone: '2' }),
    ];
    expect(resolveConsultant({ joinType: 'SELF' }, jobs, defaults)).toEqual({ source: 'BRANCH_CRM', name: '담당 B', phone: '2' });
  });

  it('C2 공고 0건 + 가입대행 → 대행 담당자', () => {
    const result = resolveConsultant({ joinType: 'PROXY', proxyManagerName: '담당 C' }, [], defaults);
    expect(result).toEqual({ source: 'PROXY', name: '담당 C' });
  });

  it('C3 직접 가입 + 직접 등록 공고만 → 기본 매니저', () => {
    const result = resolveConsultant({ joinType: 'SELF' }, [makeJob({ channel: 'SELF' })], defaults);
    expect(result.source).toBe('DEFAULT');
  });

  it('대행 가입이어도 공고가 있으면(직접 등록) 기본 매니저', () => {
    const result = resolveConsultant({ joinType: 'PROXY', proxyManagerName: '담당 C' }, [makeJob()], defaults);
    expect(result.source).toBe('DEFAULT');
  });
});
