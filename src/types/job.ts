// 채용 공고 (MSW·서버 응답 기준)

export type JobStatus = 'OPEN' | 'WAIT' | 'CLOSED';
export type ProductType = 'PAID' | 'FREE' | 'BRAND';
export type PayStatus = 'PAID' | 'AWAITING_DEPOSIT';
export type ReviewStatus = 'BEFORE' | 'AFTER';
export type JobChannel = 'SELF' | 'BRANCH' | 'CRM';

export interface Category {
  categoryCode: string;
  categoryName: string;
}

// 근무 지역·희망 근무지·회사 주소 지역 (대지역·중지역)
export interface Area {
  big: string;
  mid: string;
}

// 무통장입금 정보
export interface Deposit {
  amount: number;
  bank: string;
  account: string;
  holder: string;
  dueAt: string;
}

/** 기업 홈에서 쓰는 공고 */
export interface Job {
  /** 공고 번호 */
  jobId: number;
  title: string;
  status: JobStatus;
  productType: ProductType;
  productName?: string;
  /** 유료 상품 종료일 */
  paidEndDate?: string;
  payStatus?: PayStatus;
  /** 검수 전·후 */
  reviewStatus?: ReviewStatus;
  /** 예약 게재 */
  reserved?: boolean;
  reservedDate?: string | null;
  /** 등록 일시 */
  createdAt: string;
  /** 게재 일시 (대기 공고는 null) */
  postedAt?: string | null;
  /** 게재 시작일 */
  startDate?: string;
  /** 게재 종료일 */
  closeDate?: string;
  /** 등록 경로 */
  channel: JobChannel;
  /** 지점·CRM 담당자 */
  managerName?: string;
  managerPhone?: string;
  categoryCode?: string;
  /** 업직종 (중분류) */
  categoryName?: string;
  /** 근무 지역 */
  area?: Area;
  viewCount: number;
  /** 지원자 수 (지원 취소 포함) */
  applicantCount: number;
  /** 미열람 지원자 수 */
  unreadCount: number;
  deposit?: Deposit;
  description?: string;
  /** 작성자 아이디 */
  ownerId?: string;
}

// 공고 목록 응답
export interface JobListData {
  list: Job[];
  totalCount: number;
}

// 등록·수정 요청
export interface JobForm {
  title: string;
  categoryCode: string;
  description: string;
  closeDate: string;
}

// 기업 회원 상태별 공고 응답
export interface BizJobsData {
  list: Job[];
  counts: Record<JobStatus, number>;
}
