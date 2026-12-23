/*
 * 기업 홈 문구. 로직과 화면은 문구를 이 파일에서만 가져온다
 * 배너 문구는 아직 정해지지 않아(⚠️) 가정 문구다
 */
import type { Deposit } from '@/types';
import { formatWon } from './text';

export const MSG = {
  reservedPublishConfirm: (date: string) => `${date}에 게재하기로 예약해 둔 일자리예요. 지금 바로 게재할까요?`,
  publishDone: '게재를 마쳤어요.',
  waitingPublish: '검수를 마쳤어요. 약 90분 안에 게재돼요.',
  registGuide: '+ 새 일자리를 올리고 함께할 사람을 찾아보세요',
  deposit: {
    title: '입금 안내',
    amount: (amount: number) => `입금할 금액: ${formatWon(amount)}`,
    account: ({ bank, account, holder }: Pick<Deposit, 'bank' | 'account' | 'holder'>) => `${bank} ${account} · 받는 분 ${holder}`,
  },
};

export const TAB_LABEL = {
  ing: (count: number) => `진행 중 (${count})`,
  wait: (count: number) => `대기 중 (${count})`,
};

export const RECENT_JOB_MSG = {
  NO_RECENT: '최근 90일 동안 진행한 일자리가 없어요.',
  NONE: '아직 등록한 일자리가 없어요.',
  repost: '재등록 하기',
  continueDraft: '이어서 작성', // ⚠️ 임시저장일 때 버튼 (가정)
  regist: '새로 등록 하기',
};

export const PRODUCT_LINE = {
  PAID: (name: string | undefined, endDate: string) => `${name} (~ ${endDate})`,
  FREE: '무료',
  BRAND: '브랜드', // ⚠️ 브랜드 표기 조건 미정
};

export const WAIT_BUTTON = {
  RESERVED: '즉시 게재',
  FREE_BEFORE_REVIEW: '즉시 등록',
  FREE_AFTER_REVIEW: '게재 대기 중',
};

// 배너 문구 (⚠️ 가정 문구)
export const BANNER_MSG = {
  license: {
    tag: '영업허가증',
    button: '영업허가증 등록',
    REQUESTED: { title: '영업허가증을 등록해 주세요', desc: '추가 서류 확인이 필요해요.' },
    PENDING: { title: '영업허가증 인증을 기다리고 있어요', desc: '확인이 끝나면 알려 드릴게요.' },
    REJECTED: { title: '영업허가증 인증이 거절되었어요' },
    APPROVED: { title: '영업허가증 인증이 완료되었어요', desc: '이제 일자리를 바로 등록할 수 있어요.' },
    CANCELED: { title: '영업허가증 인증이 취소되었어요' },
  },
  deposit: {
    tag: '입금 대기',
    title: (company: string) => `${company}님, 입금을 기다리고 있어요`,
    desc: (amount: number) => `미입금 금액 ${formatWon(amount)}`,
    button: '자세히 보기',
  },
  promotion: { tag: '기간 한정 혜택', button: '상품 안내' },
  reRegister: {
    tag: '일자리 등록',
    title: (company: string) => `${company}님, 새 일자리를 등록해 보세요`,
    desc: '최근 30일 동안 등록한 일자리가 없어요.',
    button: '일자리 등록',
  },
  coupon: {
    tag: '쿠폰',
    title: (company: string) => `${company}님, 사용할 수 있는 쿠폰이 있어요`,
    desc: (name: string) => name,
    button: '쿠폰 확인',
  },
  passExpiring: {
    tag: '정액권',
    title: (company: string) => `${company}님, 정액권 기간이 곧 끝나요`,
    desc: (name: string, remain: number) => `${name} · 남은 건수 ${remain}건`,
    button: '확인하기',
  },
  resumePassExpiring: {
    tag: '이력서 열람권',
    title: (company: string) => `${company}님, 이력서 열람권 기간이 곧 끝나요`,
    desc: (name: string, remain: number) => `${name} · 남은 건수 ${remain}건`,
    button: '확인하기',
  },
  unreadApplicant: {
    tag: '지원자',
    title: (company: string) => `${company}님, 아직 확인하지 않은 지원자가 있어요`,
    button: '확인하기',
  },
};

export const COACHMARK_MSG = {
  title: '기업 홈, 이렇게 써 보세요',
  items: [
    '진행 중인 공고와 지원자 수를 한눈에 확인해요.',
    '배너에서 입금·쿠폰·이용권 소식을 알려 드려요.',
    '추천 인재에게 먼저 연락해 보세요.',
  ],
  dontShow: '다시 보지 않기',
  close: '닫기',
};

export const HOME_MSG = {
  repostConfirm: '같은 내용으로 오늘부터 30일 동안 게재할까요?',
  repostConfirmText: '재등록',
  repostDone: (jobId: number) => `재등록했어요. (공고 번호 ${jobId})`,
  publishConfirmText: '게재',
  noConsultant: '담당자 정보를 준비하고 있어요.',
};
