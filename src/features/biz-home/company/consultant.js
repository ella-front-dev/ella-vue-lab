// 담당 컨설턴트 (명세 §7). 위에서부터 처음 맞는 것을 쓴다
import { timeOf } from '@/features/biz-home/shared/text.js';

/**
 * @typedef {Object} Member
 * @property {'SELF'|'PROXY'} joinType 직접 가입 / 가입·등록 대행
 * @property {string} [proxyManagerName] 대행 담당자
 */

/**
 * @typedef {Object} ConsultantModel
 * @property {'BRANCH_CRM'|'PROXY'|'DEFAULT'} source
 * @property {string} name
 * @property {string} [phone]
 */

const MANAGED_CHANNELS = ['BRANCH', 'CRM'];

/**
 * 1. 지점·CRM이 등록·관리한 공고가 있으면 가장 최근 공고의 담당자
 * 2. 공고가 없고 대행 가입 회원이면 대행 담당자
 * 3. 그 밖에는 기본 매니저 정보
 * @param {Member} member
 * @param {import('@/features/biz-home/shared/rules.js').Job[]} jobs 내 공고 전체
 * @param {{ name: string, phone?: string }} defaults
 * @returns {ConsultantModel}
 */
export const resolveConsultant = (member, jobs, defaults) => {
  const managed = jobs
    .filter(job => MANAGED_CHANNELS.includes(job.channel) && job.managerName)
    .sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt) || b.jobId - a.jobId)[0];
  if (managed) return { source: 'BRANCH_CRM', name: managed.managerName, phone: managed.managerPhone };

  if (!jobs.length && member?.joinType === 'PROXY' && member.proxyManagerName) {
    return { source: 'PROXY', name: member.proxyManagerName };
  }

  return { source: 'DEFAULT', name: defaults.name, phone: defaults.phone };
};
