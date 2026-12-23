// 담당 컨설턴트 (명세 §7). 위에서부터 처음 맞는 것을 쓴다
import { timeOf } from '@/features/biz-home/shared/text';
import type { Job, Member } from '@/types';

// 가입 방식(Member) 타입은 src/types에 있다
export type { Member };

export interface ConsultantModel {
  source: 'BRANCH_CRM' | 'PROXY' | 'DEFAULT';
  name: string;
  phone?: string;
}

const MANAGED_CHANNELS: Job['channel'][] = ['BRANCH', 'CRM'];

/**
 * 1. 지점·CRM이 등록·관리한 공고가 있으면 가장 최근 공고의 담당자
 * 2. 공고가 없고 대행 가입 회원이면 대행 담당자
 * 3. 그 밖에는 기본 매니저 정보
 * @param jobs 내 공고 전체
 */
export const resolveConsultant = (
  member: Member | null | undefined,
  jobs: Job[],
  defaults: { name: string; phone?: string },
): ConsultantModel => {
  const managed = jobs
    .filter(job => MANAGED_CHANNELS.includes(job.channel) && job.managerName)
    .sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt) || b.jobId - a.jobId)[0];
  if (managed) return { source: 'BRANCH_CRM', name: managed.managerName as string, phone: managed.managerPhone };

  if (!jobs.length && member?.joinType === 'PROXY' && member.proxyManagerName) {
    return { source: 'PROXY', name: member.proxyManagerName };
  }

  return { source: 'DEFAULT', name: defaults.name, phone: defaults.phone };
};
