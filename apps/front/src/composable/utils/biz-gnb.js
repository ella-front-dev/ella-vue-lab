/*
 * 기업 회원 헤더·푸터의 메뉴 구성
 * target은 biz-home/targets.js의 TARGET 값. 없으면(아직 만들지 않은 화면) 눌렀을 때 "준비 중" 알림
 */
import Path from '@/paths/routingPath.js';
import { TARGET } from '@/composable/utils/biz-home/targets.js';

// 대메뉴. children이 있으면 마우스를 올릴 때 하위 메뉴가 펼쳐진다
export const BIZ_MENUS = [
  { key: 'home', name: '홈', target: TARGET.BIZ_HOME, match: Path.biz.home },
  {
    key: 'job',
    name: '일자리·지원자 관리',
    children: [
      { key: 'job-all', label: '전체 일자리' },
      { key: 'job-ing', label: '진행 중 일자리', target: TARGET.JOB_MANAGE_ING },
      { key: 'job-wait', label: '대기 중 일자리', target: TARGET.JOB_MANAGE_WAIT },
      { key: 'job-closed', label: '마감된 일자리' },
      { key: 'job-draft', label: '임시저장', target: TARGET.JOB_DRAFT },
      { key: 'applicant', label: '지원자 관리', target: TARGET.APPLICANT_LIST },
    ],
  },
  {
    key: 'talent',
    name: '인재 관리',
    children: [
      { key: 'talent-list', label: '인재 리스트', target: TARGET.TALENT_MANAGE },
      { key: 'talent-scrap', label: '스크랩 인재' },
      { key: 'talent-buy', label: '열람 구매 내역' },
    ],
  },
  {
    key: 'product',
    name: '상품·결제 관리',
    children: [
      { key: 'product-pass', label: '이용권', target: TARGET.JOB_PASS_MANAGE },
      { key: 'product-pay', label: '결제 내역', target: TARGET.JOB_EDIT_PAYMENT },
      { key: 'product-coupon', label: '쿠폰', target: TARGET.COUPON_MANAGE },
      { key: 'product-tax', label: '세금계산서' },
    ],
  },
];

// 로그인한 기업 회원의 사용자 메뉴
export const BIZ_USER_MENU = [
  { key: 'company-info', label: '기업 정보 관리' },
  { key: 'member-info', label: '회원 정보 수정' },
  { key: 'support', label: '고객센터' },
  { key: 'logout', label: '로그아웃', action: 'logout' },
];

// 일반 헤더의 "회원 서비스" (비로그인). 개인 서비스 홈은 아직 화면이 없다
export const MEMBER_SERVICE_MENU = [
  { key: 'personal-home', label: '개인 서비스 홈', service: 'PERSONAL', isHome: true },
  { key: 'biz-home', label: '기업 서비스 홈', service: 'BIZ', isHome: true, target: TARGET.BIZ_HOME },
];

// 푸터 링크. 연결할 화면이 생기면 target을 붙인다
export const FOOTER_LINKS = [
  { key: 'terms', label: '이용약관' },
  { key: 'privacy', label: '개인정보처리방침' },
  { key: 'support', label: '고객센터' },
];
