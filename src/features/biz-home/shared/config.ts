/*
 * 기업 홈 로직의 기준값
 * 명세에서 아직 정해지지 않은 항목(⚠️)은 가정값으로 두었다. 답이 오면 여기 값만 바꾼다
 */

// 글자 수 제한 (넘으면 말줄임)
export const TEXT_LIMIT = {
  companyName: 50,
  memberName: 30,
  jobTitle: 50,
  reason: 50, // 영업허가증 거절·취소 사유
  promotionName: 30,
  promotionDesc: 30,
  couponName: 20,
  talentName: 30,
};

export const BANNER = {
  // ⚠️ 영업허가증 배너가 대상이면 무조건 그것을 보여 준다 (가정)
  licenseFirst: true,
  // 재등록 유도: 이 기간 안에 등록한 진행 중 공고가 없으면 대상 (기준일: 등록일 ⚠️)
  reRegisterWithinDays: 30,
  // 정액권·열람권 종료 임박: 종료일까지 남은 날이 이 범위면 대상
  passExpiringDays: { min: 1, max: 15 },
};

export const LICENSE = {
  // ⚠️ 인증 완료 상태에서 [영업허가증 등록] 버튼을 보여 줄지 (가정: 안 보여 줌)
  showButtonWhenApproved: false,
};

export const RECENT_JOB = {
  // 최근 진행한 일자리 후보: 이 기간 안에 게재한 공고 + 이 기간 안에 저장한 임시저장 공고 (⚠️ 임시저장 기준일 = 저장일 가정)
  withinDays: 90,
};

export const JOB_TABS = {
  // 탭마다 보여 줄 공고 수. 나머지는 "공고 전체 보기"로
  maxItems: 4,
};

export const TODO = {
  // ⚠️ "재등록 가능 공고" 정의 미정. 가정: 마감한 지 이 기간 안인 공고
  repostWithinDays: 30,
};

export const TALENT = {
  maxCandidates: 50,
  // ⚠️ 화면에 보여 줄 인재 수 (가정: 시안 A의 3명)
  displayCount: 3,
  maskText: 'OO',
};

export const COACHMARK = {
  // 첫 공고 등록 후 이 기간까지 보여 준다 (⚠️ 기준일: 등록일 가정)
  showDaysAfterFirstJob: 7,
  // ⚠️ 첫 공고가 없을 때 "다시 보지 않기" 쿠키 만료 (가정: 1년)
  cookieDaysWithoutJob: 365,
};

// ⚠️ 담당자 정보가 없을 때 보여 줄 "일자리 등록 매니저" (가정: 운영 설정 고정값. 더미 값)
export const DEFAULT_MANAGER = {
  name: '일자리 등록 매니저',
  phone: '0000-0000',
};

// ⚠️ 상담 가능 시간 (가정: 운영 설정 고정값)
export const CONSULT_HOURS = '평일 9시~18시';
