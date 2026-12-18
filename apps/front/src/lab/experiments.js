/*
 * 연습장 실험 기록. 화면(목록·사이드바·상세)은 이 배열 하나만 읽는다
 * { slug, title, category, status: 'done'|'wip', summary, problem, attempt, result, date, demo }
 * demo: 상세 아래에 보여 줄 확인 방법. to가 있으면 샘플의 그 화면으로 연결하고, component가 있으면 lab/demos/index.js의 데모를 그린다
 * before·after: 바꾸기 전과 후의 방식(짧게), evidence: 근거(원본 작업 문서의 날짜·절, 현재 코드와 커밋). 추측은 (추측)으로 표시
 * example: true는 코드에서 뽑은 예시(내가 겪은 시행착오가 아님). 실제 기록은 직접 겪은 것만 example 없이 넣는다
 * 내용은 이 저장소에 실제로 있는 코드에서만 뽑는다 (없는 실험을 지어내지 않는다)
 */
import Path from '@/paths/routingPath.js';

export const experiments = [
  {
    slug: 'parallel-partial-failure',
    title: '여러 API 병렬 호출과 부분 실패',
    category: 'API',
    status: 'done',
    summary: '한 화면이 API 여러 개를 동시에 부를 때, 하나가 실패하면 화면을 어떻게 보여 줄지 정한 기록.',
    problem:
      '기업 홈 화면은 API 세 개를 Promise.all로 동시에 불렀다. 하나라도 실패하면 성공한 영역까지 모두 버리고 빈 화면 위에 실패 안내를 띄웠는데, 안내 버튼이 [다시 시도] 하나뿐이라 서버가 계속 실패하면 안내가 반복될 뿐 빠져나갈 수 없었다. 또 데이터가 비어 있으면 "아직 공고를 한 번도 등록하지 않음" 안내를 보여 주게 되어 있어서, 아직 불러오는 중이거나 실패해서 비어 있을 때도 그 안내가 잠깐(또는 계속) 잘못 보였다.',
    attempt:
      '첫째, 실패 안내를 [다시 시도] / [메인으로 이동] 두 버튼으로 바꿨다(문구는 기획에 없어서 개발에서 정함). 둘째, "불러오기가 끝났는지"와 "실패했는지"를 따로 기록해서, 끝났고 실패하지 않았을 때만 "등록 전" 안내를 보이게 했다. 원본에서는 한때 영역별로 나눠 합치다가, 로그인 전·후 화면을 같은 방식으로 맞추려고 "하나라도 실패하면 전체 실패"로 다시 묶었다. 이 연습장에서 다시 만들 때는 Promise.allSettled로 바꾸고, 회사 정보·공고처럼 없으면 화면을 못 그리는 영역(필수)과 공지·인재처럼 없어도 되는 영역(선택)을 나눴다.',
    result:
      '계속 실패해도 사용자가 메인으로 빠져나갈 수 있고, 실패·로딩 중에 "등록 전" 안내가 뜨지 않는다. 현재 구현은 선택 영역이 실패해도 나머지는 그대로 보여 주고, 실패 안내는 한 번만 띄운다. 남은 것: 현재 구현의 실패 안내에는 [다시 시도] 버튼이 없다(데모의 버튼은 비교용). 필수·선택을 어떻게 나눌지는 기획이 정한 것이 아니라 내가 정한 기준이다(추측).',
    before:
      'Promise.all → 하나라도 실패하면 전체 실패, 성공한 영역도 버림. 실패 안내는 [다시 시도]만. 비어 있으면 무조건 "등록 전" 안내.',
    after:
      'Promise.allSettled → 영역별 성공·실패. 필수 영역 실패만 화면 실패, 선택 영역은 그 칸만 비움. "불러옴 && 실패 아님 && 0건"일 때만 "등록 전" 안내. 원본 수정본은 [다시 시도]/[메인으로 이동].',
    evidence: [
      '작업 메모 §7 "기업 홈 조회 실패 알럿 (2026-11-24)": [다시 시도] 하나뿐이라 반복되던 알럿을 2버튼으로',
      '작업 메모 §7 "조회 통일·실패 화면 (2026-12-09)": 영역별 부분 병합을 지우고 하나라도 실패하면 실패로 통일, 실패해도 "등록 전 확인"만 막음',
      '작업 메모 §4: 3개 영역 응답을 Promise.all로 받아 한 객체로 합침',
      '원본 화면 코드: 조회 실패 여부와 첫 조회 완료 여부를 따로 두고, 끝난 뒤에만 현황 영역을 그림',
      '현재 코드: pages/biz/BizHome.vue의 Promise.allSettled와 필수(회사·공고)/선택 영역 (fa06070), ready 플래그로 불러온 뒤에만 그림',
    ],
    date: '2026-12-18',
    demo: {
      text: '영역마다 가짜 API의 결과(성공·실패·네트워크 오류·느리게)를 고르고 세 방식으로 불러 본다. "원본 첫 구현"은 불러오는 중에도 "공고 없음" 안내가 뜨고 실패 안내에서 빠져나갈 수 없다. 공지사항만 실패로 두면 현재 방식은 그 칸만 비운다.',
      component: 'parallel-load',
    },
  },
  {
    slug: 'router-token-refresh',
    title: '라우터 가드의 토큰 확인과 재발급',
    category: '인증',
    status: 'done',
    example: true,
    summary: '로그인이 필요한 화면으로 이동하기 전에 토큰을 확인하고, 만료면 한 번 재발급한다.',
    problem: '저장된 토큰이 만료됐는데도 화면이 열리면 첫 API 호출에서야 실패해 화면이 반쯤 그려진 채 로그인으로 튕긴다.',
    attempt:
      '전역 beforeEach에서 meta.requiresAuth 화면만 토큰을 서버에 확인하고, 만료(AUTH002)면 리프레시 토큰으로 재발급한다. 실패하면 로그아웃 후 원래 주소를 redirect로 넘긴다. 로그인 전 화면(meta.guestOnly)은 유효한 로그인일 때만 돌려보낸다. (routes/index.js의 ensureValidToken)',
    result: '만료된 로그인은 이동 전에 정리되고, 다시 로그인하면 원래 가려던 화면으로 돌아간다. 기업 회원 전용 화면은 meta.companyOnly로 한 번 더 막는다.',
    date: '2026-11-26',
    demo: {
      text: '로그아웃 상태에서 공고 등록 화면을 열면 로그인 화면으로 가고, 로그인하면 등록 화면으로 돌아온다. 개발 모드 콘솔에서 __mock.expire()로 토큰을 만료시켜 재발급도 볼 수 있다.',
      to: Path.job.regist,
      label: '공고 등록 화면 열기',
    },
  },
  {
    slug: 'msw-dev-mock',
    title: '백엔드 없이 MSW로 API 흉내',
    category: '목업',
    status: 'done',
    example: true,
    summary: '개발 모드에서만 MSW가 API를 대신 응답하고, 운영 빌드에서는 번들에서 빠진다.',
    problem: '서버가 없어 화면을 만들 수 없고, 상황별 화면(입금 대기, 검수 반려 등)을 만들어 보기도 어렵다.',
    attempt:
      '첫 API 호출 전에 MSW를 시작하고(main.js), 응답 형식 { code, msg, data }를 먼저 정해 핸들러를 만든다. 상황은 콘솔 __mock.scenario(name)·__mock.bizCase(name)로 바꾸고, __mock.reset()으로 저장 데이터를 초기화한다.',
    result: '서버 없이 로그인·공고·기업 홈 화면을 상황별로 확인할 수 있다. 운영 빌드는 조건이 false가 되어 src/mocks/가 포함되지 않는다.',
    date: '2026-10-15',
    demo: {
      text: '개발 서버에서 기업 회원 테스트 계정으로 로그인한 뒤, 콘솔에서 __mock.bizCase(...)를 바꿔 가며 기업 홈 배너가 달라지는지 본다. 계정은 apps/front/CLAUDE.md 참고.',
      to: Path.biz.home,
      label: '기업 홈 열기',
    },
  },
  {
    slug: 'api-get-retry',
    title: 'GET 요청 자동 재시도와 백오프',
    category: '네트워크',
    status: 'done',
    example: true,
    summary: '일시적인 네트워크 오류·429·502·503·504에서 GET만 최대 2회 다시 시도한다.',
    problem: '잠깐의 네트워크 끊김이나 서버 과부하에도 바로 실패 알림이 떠서, 다시 누르면 되는 일을 사용자가 해야 한다.',
    attempt:
      'useAxios.call()을 거치는 GET만 0.5초에서 시작하는 지수 백오프(±30% jitter)로 재시도하고, Retry-After(상한 10초)를 존중하며, 취소되면 멈춘다. POST 등은 중복 처리 위험 때문에 하지 않는다. (api/retry.js)',
    result: '테스트 25개로 재시도 조건·대기 시간·취소를 확인했다. 남은 것: 재시도마다 timeout 30초가 따로 적용돼 최악 약 90초가 걸릴 수 있다.',
    date: '2026-11-26',
    demo: {
      text: '브라우저 개발자 도구에서 네트워크를 잠깐 끊고 공고 목록을 열면 같은 GET 요청이 간격을 두고 다시 나간다.',
      to: Path.job.list,
      label: '공고 목록 열기',
    },
  },
];

export const findExperiment = slug => experiments.find(e => e.slug === slug) ?? null;

// 카테고리 목록 (배열에 나온 순서)
export const categories = [...new Set(experiments.map(e => e.category))];
