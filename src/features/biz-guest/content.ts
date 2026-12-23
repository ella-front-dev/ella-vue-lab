// 로그인 전 기업 소개 화면의 고정 내용. 모두 직접 쓴 일반 문구다

// 롤링 배너. tone은 배경색 계열(CSS 클래스 biz-guest-banner-tone-*)
export const BANNERS = [
  { key: 'b1', tone: 'a', title: '공고 등록부터 지원자 확인까지', text: '한 화면에서 채용 과정을 관리해 보세요.' },
  { key: 'b2', tone: 'b', title: '처음이라면 무료 공고로 시작', text: '첫 공고는 부담 없이 올릴 수 있어요.' },
  { key: 'b3', tone: 'c', title: '맞는 인재를 먼저 찾아보세요', text: '이력서를 보고 직접 연락할 수 있어요.' },
];

// 프로모션 카드
export const PROMOTIONS = [
  { key: 'p1', title: '무료 공고 1건', text: '가입하면 바로 쓸 수 있어요.' },
  { key: 'p2', title: '인재 열람 쿠폰', text: '첫 공고를 올리면 드려요.' },
  { key: 'p3', title: '채용 상담', text: '담당자가 등록을 도와드려요.' },
];

// 서비스 소개 탭
// points: 특징 카드 3개 (icon은 화면에서 @mdi/js 아이콘으로 바꾼다), steps: 시작하는 순서
export const INTRO_TABS = [
  {
    key: 'post',
    label: '공고 등록',
    title: '공고 등록',
    text: '직무와 조건을 입력하면 몇 분 안에 공고가 올라가요. 임시저장도 할 수 있어요.',
    points: [
      { icon: 'form', title: '간단한 입력', text: '직무·지역·조건만 고르면 돼요.' },
      { icon: 'draft', title: '임시저장', text: '쓰던 공고는 저장해 두고 이어서 써요.' },
      { icon: 'repost', title: '재등록', text: '마감한 공고를 그대로 다시 올려요.' },
    ],
    steps: ['회원가입', '공고 작성', '게재 시작'],
  },
  {
    key: 'manage',
    label: '지원자 관리',
    title: '지원자 관리',
    text: '지원자를 한곳에서 확인하고 새 지원자는 알림으로 알려드려요.',
    points: [
      { icon: 'list', title: '한곳에서 확인', text: '공고별 지원자를 한 화면에서 봐요.' },
      { icon: 'bell', title: '새 지원 알림', text: '확인 안 한 지원자를 놓치지 않아요.' },
      { icon: 'chart', title: '공고 현황', text: '조회·지원 수로 반응을 확인해요.' },
    ],
    steps: ['지원 알림', '이력서 확인', '연락하기'],
  },
  {
    key: 'talent',
    label: '인재 찾기',
    title: '인재 찾기',
    text: '공개된 이력서에서 조건에 맞는 인재를 찾아 직접 제안할 수 있어요.',
    points: [
      { icon: 'search', title: '조건 검색', text: '지역·경력으로 인재를 골라요.' },
      { icon: 'star', title: '맞춤 추천', text: '내 공고와 맞는 인재를 추천해요.' },
      { icon: 'send', title: '직접 제안', text: '마음에 드는 인재에게 먼저 연락해요.' },
    ],
    steps: ['조건 고르기', '이력서 열람', '제안 보내기'],
  },
];

// 간편 로그인 버튼. key는 서버로 보내는 값, mark는 로고가 들어가기 전까지 동그라미 안에 보여 줄 글자
export const SOCIAL_LOGINS = [
  { key: 'social-a', label: '간편 로그인 A', mark: 'A' },
  { key: 'social-b', label: '간편 로그인 B', mark: 'B' },
  { key: 'social-c', label: '간편 로그인 C', mark: 'C' },
  { key: 'social-d', label: '간편 로그인 D', mark: 'D' },
];
