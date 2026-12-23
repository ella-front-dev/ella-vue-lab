// 기업 회원 홈 원본 데이터 (회사 정보, 이용권, 임시저장, 이력서)
import type { Area } from './job';

/** 정액권·이력서 열람권 */
export interface Pass {
  passId?: number;
  kind: 'JOB_PASS' | 'RESUME_PASS';
  name: string;
  status: 'IN_USE' | 'EXPIRED';
  startDate: string;
  endDate: string;
  /** 남은 건수 */
  remain: number;
}

export interface Coupon {
  couponId?: number;
  name: string;
  usable: boolean;
  isFirstPurchase: boolean;
}

/** 진행 중 프로모션 */
export interface Promotion {
  promotionId?: number;
  name: string;
  desc: string;
  productIds: string[];
}

/** 무통장입금 결제 대기. dueAt이 날짜만 있으면 그날 끝까지 */
export interface PendingPayment {
  jobId?: number;
  registeredAt: string;
  dueAt: string;
  amount: number;
}

export type LicenseStatus = 'REQUESTED' | 'PENDING' | 'REJECTED' | 'APPROVED' | 'CANCELED' | 'NOT_TARGET';

/** 영업허가증 */
export interface LicenseInfo {
  status: LicenseStatus;
  /** 거절·취소 사유 */
  reason?: string;
}

/** 가입 방식 */
export interface Member {
  /** 직접 가입 / 가입·등록 대행 */
  joinType: 'SELF' | 'PROXY';
  /** 대행 담당자 */
  proxyManagerName?: string;
}

/** 회사 정보 + 기업 홈 판단에 쓰는 원본 */
export interface Company {
  companyName: string;
  managerName?: string;
  member: Member;
  area: Area;
  license: LicenseInfo | null;
  pendingPayments: PendingPayment[];
  passes: Pass[];
  coupons: Coupon[];
  promotions: Promotion[];
  firstJobRegisteredAt: string | null;
}

/** 임시저장 공고 */
export interface Draft {
  draftId: number;
  title: string;
  savedAt: string;
}

/** 인재 이력서 원본. 이름은 가리지 않은 값 */
export interface Resume {
  id: string;
  name: string;
  gender: 'M' | 'F';
  /** ⚠️ 만 나이·한국식 미정. 받은 값을 그대로 보여 준다 */
  age: number;
  isPublic: boolean;
  /** 희망 근무지 (선택 순서) */
  areas: Area[];
  /** 희망 업직종 중분류 (선택 순서) */
  jobs: { mid: string }[];
  /** 총 경력 개월. null·0이면 신입 */
  careerMonths: number | null;
  title: string;
}

/** 이력서 원본 + 우리 회사에 지원·열람한 인재 */
export interface ResumesData {
  list: Resume[];
  appliedIds: string[];
  viewedIds: string[];
}
