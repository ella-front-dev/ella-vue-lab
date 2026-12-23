// 여러 영역이 같이 쓰는 판단: 진행 중 공고, 사용 중 이용권
import { isTodayBetween } from './text.js';

/**
 * 기업 홈에서 쓰는 공고 (MSW·서버 응답 기준)
 * @typedef {Object} Job
 * @property {number} jobId 공고 번호
 * @property {string} title
 * @property {'OPEN'|'WAIT'|'CLOSED'} status
 * @property {'PAID'|'FREE'|'BRAND'} productType
 * @property {string} [productName]
 * @property {string} [paidEndDate] 유료 상품 종료일
 * @property {'PAID'|'AWAITING_DEPOSIT'} [payStatus]
 * @property {'BEFORE'|'AFTER'} [reviewStatus] 검수 전·후
 * @property {boolean} [reserved] 예약 게재
 * @property {string} [reservedDate]
 * @property {string} createdAt 등록 일시
 * @property {string} [postedAt] 게재 일시
 * @property {string} [startDate] 게재 시작일
 * @property {string} [closeDate] 게재 종료일
 * @property {'SELF'|'BRANCH'|'CRM'} channel 등록 경로
 * @property {string} [managerName] 지점·CRM 담당자
 * @property {string} [managerPhone]
 * @property {string} [categoryName] 업직종 (중분류)
 * @property {{ big: string, mid: string }} [area] 근무 지역
 * @property {number} viewCount
 * @property {number} applicantCount 지원자 수 (지원 취소 포함)
 * @property {number} unreadCount 미열람 지원자 수
 * @property {{ amount: number, bank: string, account: string, holder: string, dueAt: string }} [deposit]
 */

/**
 * 정액권·이력서 열람권
 * @typedef {Object} Pass
 * @property {'JOB_PASS'|'RESUME_PASS'} kind
 * @property {string} name
 * @property {'IN_USE'|'EXPIRED'} status
 * @property {string} startDate
 * @property {string} endDate
 * @property {number} remain 남은 건수
 */

// ⚠️ "진행 중" 정의 미정. 가정: 상태가 진행 중이고 오늘이 게재 기간 안
// 기간 날짜가 없거나 잘못되면 진행 중·사용 중이 아닌 것으로 본다
export const isIngJob = (job, now) => job.status === 'OPEN' && isTodayBetween(job.startDate, job.closeDate, now);

// 사용 중 이용권: 사용 기간 안 + 남은 건수 1건 이상
export const isPassInUse = (pass, now) =>
  pass.status === 'IN_USE' && pass.remain >= 1 && isTodayBetween(pass.startDate, pass.endDate, now);
