# 진행 상황

<!--
막는 실패: 세션이 바뀔 때마다 에이전트가 기억 없이 시작해서, 했던 일을 반복하거나 중간 결정을 잃는 것.
규칙: 세션 시작 시 읽고, 끝날 때 갱신한다. 최신 내용이 위로. 세션당 한 단위 작업.
이 파일이 저장소 전체의 유일한 진행 기록이다.
-->

## 현재 목표
1부: 비공개 참고 자료 보완(`_doc/` 안, 10~13단계) → 2부: `apps/` 직접 작성 → 3부: 기능 구현

## 다음 세션에서 이어갈 것
- **mobile·admin 환경 세팅과 뼈대 완료** (2026-10-19, main 병합: `feat/mobile-setup`·`feat/mobile-skeleton`·`feat/admin-setup`·`feat/admin-skeleton`). 둘 다 front와 같은 구성(Vue 3.3, Vite 4, Vuetify 3.3.6 고정, Pinia, axios, MSW)에 테스트 도구만 뺌. mobile 8100(npm), admin 8090(pnpm 11, `pnpm-workspace.yaml`은 빌드 스크립트 허용 목록 `allowBuilds`만)
  - 뼈대 범위(최소): 로그인·홈(대시보드)·404, 라우터·토큰 가드, 401 AUTH002 재발급, 레이아웃(`meta.layout.pageType`), MSW 인증(`mobile`: `user01`, `admin`: `admin01`, 비밀번호 `test1234`, 개발 모드에서 로그인 미리 입력), 공개 CSS. 공고 화면·세션 타이머·권한별 메뉴·네이티브 브리지는 범위 밖
  - lint 0, build 성공, 결과물에 MSW·테스트 계정 없음, dev 서버 응답 200 확인. reviewer 차단 이슈 없음. 반영: 직접 로그아웃 때 만료 알림 안 뜸(로그아웃 정보를 먼저 지움), 로그인 화면에서 redirect 순환 방지, 토큰 확인·재발급 실패는 인터셉터가 아니라 가드가 처리
  - **TODO 사용자 확인**: ① `apps/admin/.env`, `.env.dev/stg/prd` 4개는 만들어 뒀지만 값이 더미인지 확인 전이라 **커밋 안 함** (확인되면 커밋). ② 브라우저 확인(mobile 8100·admin 8090: 로그인, 홈, 로그아웃, 아래 탭/왼쪽 메뉴 "준비 중", `__mock.expire()` 뒤 재발급, 점검 시나리오)
  - **남은 것**: front의 `useAxios.js`·`HeaderLayout.vue`에도 같은 문제(직접 로그아웃 때 만료 알림, 로그인 화면 redirect 순환, 가드의 재발급 실패 알림 겹침)가 있음 — 수정은 사용자 확인 후. 다음 계획: mobile 공고 조회 화면, admin 공고 관리(목록·등록·수정·삭제), 앱별 README 보강, 두 앱 `VITE_STYLE=private` 준비
- **순서 (2026-10-15 사용자 결정)**: front 공통 기준 정리 → **웹(front) 기능 구현 계획 작성·승인** → 구현 → mobile → admin
- **기업 홈 3단계 화면 연결 완료** (`feat/biz-home-screen`, 2026-10-16, main 병합): `BizHome.vue`가 `company`·`jobs?status=ALL&size=0`·`drafts`·`resumes`·공지·FAQ를 받아 `biz-home` 순수 함수로 배너(`BizBanner`)·현황·최근 일자리·진행/대기 탭·컨설턴트·인재·코치마크(`BizCoachmark`)를 그림. 즉시 게재·재등록 뒤에는 전체를 다시 불러옴. 이동은 `targets.js`의 `goTarget`(없는 화면은 "준비 중")
  - 코치마크: "다시 보지 않기"는 쿠키(만료는 `coachmarkCookieExpires`), 그냥 닫기는 sessionStorage(로그인 때 지움). 시안에 없어 배치는 대화 창 하나에 안내 3개
  - 기업 정보 인증 줄은 날짜 없이 버튼만("준비 중"). 시안 아래 초록·보라 배너는 범위 밖이라 그대로
  - 로그인 화면에 `biz01`/`test1234` 미리 입력: `MODE==='dev' && VITE_USE_MSW!=='N'`일 때만. prd 빌드 결과물에 `test1234`·`biz01` 없음 확인
  - 정리: `/v1/biz/summary`·`talents/recommend` API·핸들러·`TALENTS`·`bizSummary`, 회사 응답의 `consultant`·`certifiedUntil`·`products` 삭제
  - 확인: lint 0, 테스트 76 통과, build 성공, reviewer 차단 이슈 없음(코치마크 재표시·키보드 반영)
  - **TODO 브라우저 확인 (사용자가 나중에)**: `__mock.reset()` 후 biz01·biz02로 `__mock.bizCase(...)` 상황별 배너·최근 일자리·탭 버튼(즉시 게재·입금 안내)·재등록·인재·코치마크, 로그인 미리 입력, `VITE_STYLE=private` 배치. 남긴 것: 임시저장 조회 실패 시 최근 공고가 임시저장을 빼고 보임, 다시 불러오면 배너·인재가 바뀜(무작위)
- **기업 홈 4단계 메뉴 가드 완료** (`feat/biz-home-guard`, 2026-10-16, main 병합): `navGuard.js`에 `goMenu(router, menu, isLoggedIn)` 추가, 기업 헤더(`HeaderLayout.vue`) 메뉴 5개를 연결. 미로그인이면 `/auth/login?redirect=원래주소`(LoginPage의 `safeRedirect`와 같은 키). 아직 없는 화면(공고 관리·인재 검색·상품 관리·결제 내역)은 로그인 여부와 상관없이 `showPreparing()` (돌아갈 화면이 없어서, 사용자 승인). 메인 헤더 "회원 서비스"(`CONFIRM_LOGIN`, `MSG.loginConfirm`)는 화면에 연결하지 않고 함수·테스트만. 로고 링크·"공고 등록" 버튼은 범위 밖. lint 0, 테스트 81 통과, build 성공
  - **TODO 브라우저 확인 (사용자가 나중에)**: 로그아웃 상태(또는 `__mock.expire()` 후)에서 기업 헤더 메뉴 클릭 → 로그인 화면 → 로그인 뒤 원래 화면으로 복귀, 준비 중 알림(로그인·미로그인 모두), 헤더 "홈" 선택 표시, `VITE_STYLE=private`에서 메뉴 버튼 모양(`:to` 링크에서 클릭 버튼으로 바뀜)
- **▶ 다음**: 기업 홈 1~4단계 끝. 남은 것은 W2~W5(보류), admin, mobile — 사용자가 요청할 때
- **기업 홈 2단계 MSW 데이터 확장 완료** (`feat/biz-home-mock`, 2026-10-15, main 병합): 기존 응답은 그대로 두고 필드·API만 더함
  - 공고(`mocks/db.js`): 상품·결제·검수·예약·`postedAt`·등록 경로·담당자·근무 지역·입금 정보. 대기 공고는 biz01에 예약·입금 대기·무료 검수 전·후 4건, biz02에 경우 없음(UNKNOWN) 1건. 공개 목록·상세에서는 결제·담당자 항목을 뺌. 등록은 회사 지역, 재등록은 원래 공고 지역
  - 회사·임시저장·이력서(`mocks/bizDb.js`, `COMPANIES`를 db.js에서 옮김): biz01 직접 가입·영업허가증 대상 아님·이용권·쿠폰·프로모션, biz02 가입 대행·영업허가증 신청. `products`는 이용권·쿠폰에서 계산
  - API: `GET /v1/biz/drafts`, `GET /v1/biz/resumes`, `jobs?status=ALL&size=0`, `POST /v1/biz/jobs/:id/publish`(결제 완료 예약 대기만, 아니면 E409). `actions/useBiz.js`에 함수 추가(아직 화면에서 안 씀)
  - 상황 바꾸기 `__mock.bizCase(name)` (`mocks/bizCase.js`): 배너 하나만 대상이 되는 13가지 + `no-jobs`·`first-job`·`recent-draft`. 저장 데이터는 그대로, `/v1/biz/*` 응답만 바꿈
  - reviewer 차단 이슈 없음. 반영: 씨드 게재 시각을 그날 0시로(09시 전 `recent-draft`가 틀리던 문제), deposit 상황은 실제 입금 대기 공고 사용, reset 안내. 남겨 둔 것: `reregister`는 등록·시작·게재일만 옮김(종료일 그대로), 화면의 `products` 값이 이용권·쿠폰 기준으로 바뀜(biz01 쿠폰 4→2, biz02 열람권 3→0, 의도)
  - 확인: 모든 상황 × biz01·biz02를 1단계 순수 함수에 넣어 의도한 배너 하나만 나오는지 node로 확인(스크립트는 커밋 안 함), 즉시 게재·재등록·공개 항목 숨김 확인. lint 0, 테스트 76 통과, build 성공, 결과물에 MSW 데이터 없음
- **기업 홈 로직 1단계 완료** (`feat/biz-home-logic`, 2026-10-15, main 병합): 로직 명세(`_doc/plan/biz-home-logic-spec.md`)의 노출·판단 로직을 `apps/front/src/composable/utils/biz-home/` 순수 함수로. Vitest 0.34.6 + @vue/test-utils 2.4.6 + jsdom 22.1.0 추가(사용자 승인, npm 11.19.0으로 설치). 테스트 76개 통과(명세 §14 전부 + 경계값·날짜 보충), reviewer 차단 이슈 없음(날짜 null 처리·입금 기한·시간대 권장 반영), lint 0, build 성공
  - 계획 (사용자 승인): 1단계 순수 함수+테스트 → **2단계 MSW 데이터 확장**(공고 상품·결제·검수·예약·등록 경로·담당자·입금 정보, 임시저장, 영업허가증, 가입 방식, 이용권·쿠폰·프로모션, 이력서 원본·지원/열람 ID, 즉시 게재 API, 배너 시나리오) → 3단계 화면 연결(배너, 최근 일자리, 탭·대기 중 버튼, 컨설턴트, 인재, 집계, 코치마크) → 4단계 메뉴 가드(기업 메뉴만 연결, 메인 헤더 "회원 서비스"는 함수만)
  - 판단은 프론트 순수 함수, MSW는 원본 데이터만 (명세 방식). 이름 가리기는 명세의 `OO`
  - 미확정(⚠️) 항목 답변 자료는 아직 없음 → 명세 가정값으로 `config.js`에
  - 명세 §12 문구(confirm·alert·입금 안내·등록 안내·로그인 확인)는 그대로 쓰지 않고 뜻만 살려 다시 씀 (사용자 결정). 짧은 버튼 이름(재등록 하기, 즉시 등록 등)은 일반 표현이라 유지
  - 해석으로 정한 것: 재등록 배너의 진행 중은 상태만(`OPEN`), 집계의 진행 중은 게재 기간까지 확인. 컨설턴트는 담당자 이름이 있는 지점·CRM 공고 중 가장 최근 것. 결제 완료·예약 아님 유료 대기 공고는 `UNKNOWN`(버튼 없음)
- **하네스 (2026-10-15, main 병합)**: 위험 명령(rm -rf, 강제 푸시, reset --hard, git clean -f)은 차단 대신 승인 창. auto mode에서도 승인 창이 뜨는 것 확인. `.env` 출력·chmod -R 777은 계속 차단. 훅은 명령 문자열 전체를 보므로 커밋 메시지에 위험 패턴 글자가 있으면 걸린다 → 메시지는 파일로 `git commit -F`. 이 세션(auto mode)은 `.claude/` 파일 수정이 자동 판단에 막혀 사용자가 직접 고침
- **front 공통 기준 정리** (`feat/front-base`): 레이아웃(`PageLayout` + `meta.layout.pageType`), 알림·로딩·점검 컴포넌트 분리, 공개 CSS를 비공개 스타일과 같은 파일 나눔·레이아웃 클래스 이름으로, 공고 수정·삭제는 작성자 본인만(MSW `ownerId`, 계정 `biz02` 추가). lint 0·build 성공(비공개 폴더 없이도), 결과물에 MSW 없음
- **W1 기업 홈 완료** (`feat/biz-home`, 2026-10-15 main 병합): 시안 b 배치. lint 0·build 성공, MSW db 함수 node 시험 10개 통과, reviewer 차단 이슈 없음(권장 반영). 브라우저 확인은 사용자 몫 (`__mock.reset()` 먼저)
  - 비공개 CSS의 기업 홈 스타일은 시안보다 예전 배치라 맞추지 않음 → 이 화면은 자체 클래스 `biz-home-*`
  - 2026-10-15 스타일 재작업 (`feat/biz-home-style`): 사용자 목표 "private에서 원본과 같은 디자인, 문구만 다르게". 원본 CSS는 계속 커밋하지 않음(사용자 선택)
    - CSS 변수 이름·공통 컴포넌트 클래스(btn, btn-link, flag, title-*, txt-*, text-*)를 원본과 같은 이름으로. 공개 쪽 정의는 값·작성 방식을 따로 (reviewer가 원본 선언 블록 복사를 한 번 잡아서 다시 씀)
    - 시안 전용 배치는 `src/styles/shared/`(항상 로드, 변수만)
    - private 아이콘은 대체 이미지라 회색 사각형. 배치·여백은 시안을 보고 정한 값 → 사용자 화면 확인 후 조정
  - **보류 (2026-10-15 사용자 결정)**: 지금은 기업 홈만, 데이터는 MSW 목 데이터로만 둔다. 아래는 사용자가 요청할 때 시작
    - W2 공고·지원자 관리(내 공고 목록·상태 탭, 지원자 목록, 열람 처리), W3 인재 검색·면접 제안, W4 공지·FAQ, W5 상품·쿠폰 조회, 개인 회원 지원하기
  - 기업 헤더 메뉴: 홈, 공고 관리, 인재 검색, 상품 관리, 결제 내역 (홈 외에는 준비 중 알림)
- 웹 기능 구현 계획 기준: 시안 `_doc/img/기업서비스 홈_a·b.jpg`(기업 회원 홈 대시보드) 기준. 시안에 실제 회사·사람 이름, 전화번호가 있으니 배치만 참고하고 글자·이미지는 쓰지 않는다. 비공개 스타일 `biz.css` 앞부분이 기업서비스 홈 스타일
- front API 설계: 응답 `{code,msg,data}`, 성공 `0000`, 인증 `/api/auth/v1/{login,logout,token/verify,token/refresh,system/status}`, 공고 `/api/job/v1/jobs(/:jobId)`·`/categories`. 401+AUTH002 → 재발급 1회 후 재시도
- 2026-10-15 브라우저 확인: 로그인, 목록, 상세(작성자만 수정·삭제 버튼), 남의 공고 수정 주소 차단, 등록, 토큰 만료 후 재발급, `VITE_STYLE=private` 전환 정상. Vuetify 테마 주 색상을 공개 CSS와 맞춤. 남은 확인: 삭제, 로그아웃, 점검 화면, 빈 목록 시나리오
- `.env*`는 읽지 않는다. 비공개 스타일로 띄울 때는 `VITE_STYLE=private npx vite serve --port 8081 --mode dev`처럼 환경 변수로 넘긴다 (다른 포트는 로그인 정보가 따로 저장됨)
- 참고 자료 폴더 이름이 `_doc/sample-guide_v1`로 바뀜. `_doc/rehearsal/`은 이 PC에 없음
- 이 PC 환경(2026-10-15 확인): Node 22.23.2, npm 10.9.8, pnpm 11.22.0 → 기준(Node 24.21.0, npm 11.19.0)과 다름. `npm ci`는 이 버전으로 했고 lockfile 변경 없음. npm·pnpm 설치를 동시에 돌리지 말 것
- 비공개 스타일 준비법 (git 제외): 참고 자료 `front/files/css/*.css`를 `apps/front/src/styles/private/`에 복사 → 참고 자료의 대체 자산 스크립트로 `src/styles/private/assets/`에 생성 → CSS의 `@/assets/`를 `./assets/`로 치환
- 차단 훅이 강제 삭제 명령을 막는다 (명령 안의 글자만 있어도). 임시 폴더는 새 이름으로 만든다
- 1부 작업물은 전부 `_doc/` 안에만 둔다

## 할 일 — 1부 (`_doc/` 안, 커밋 안 함)
- [x] 10단계 MSW: 작성·lint·build·API 시험 완료 (브라우저 확인 보류)
- [x] 11단계 개발 문서("새 화면 추가하는 법"), 전체 개요 — front 문서대로 화면 추가해 검증
- [x] 12단계 리허설: 가이드 재조립 결과가 리허설 앱과 동일
- [x] 13단계 마무리: 링크·용어 통일, 재점검 (참고 자료 CLAUDE.md 기준 완료)

## 할 일 — 2부 (`apps/`, 커밋)
- [x] 시작 전 결정: API 주소·결과 코드를 일반적인 이름으로 바꾼다 (2026-10-15)
- [x] `apps/front` 세팅·뼈대·MSW(조회)·화면(로그인·목록·상세) — main 병합 (2026-10-15)
- [x] `apps/front` 마무리 (`feat/front-finish`, 2026-10-15): 401 중복 처리·재발급 timeout, MSW 등록·수정·삭제, 등록·수정 화면, 상세 삭제(기업 회원), 공개 CSS 보강
  - 남음: 브라우저 확인(이 PC에서 Chrome 자동 조작 불가 → 사용자 수동 확인)
- [x] 공통 기준 정리 (`feat/front-base`, 2026-10-15): 레이아웃·전역 컴포넌트·CSS 파일 나눔·작성자 본인 확인
- [x] 웹 기능 구현 계획 (기업 회원 홈 시안 기준, W1~W5)
- [x] W1 기업 홈 (`feat/biz-home`, 2026-10-15)
- [ ] (보류) W2~W5, 개인 회원 지원하기 — 사용자가 요청할 때
- [x] `apps/admin`·`apps/mobile` 환경 세팅과 뼈대 (2026-10-19)
- [ ] `apps/admin` (pnpm): 공고 관리(목록·등록·수정·삭제)
- [ ] `apps/mobile` (npm): front 조회 화면을 모바일 레이아웃으로
- 원칙: 세션당 한 단계, 단계마다 lint·build → reviewer → 커밋·병합
- [ ] 공개 문서는 README에: 루트 README(개요), 앱별 README(실행법, MSW 사용법, 새 화면 추가하는 법)

## 할 일 — 3부
- [x] 기능 구현 계획 수립 (웹 W1~W5, 기업 홈 우선)
- [x] 기업 홈 1단계 로직(`feat/biz-home-logic`) → 2단계 MSW 데이터(`feat/biz-home-mock`) → 3단계 화면 연결(`feat/biz-home-screen`) → 4단계 메뉴 가드(`feat/biz-home-guard`)
- [ ] TODO 브라우저 확인: 3단계·4단계 항목은 위 "다음 세션에서 이어갈 것"에 적어 둠 (사용자가 나중에)
- [ ] (보류) W2 공고·지원자 관리, W3 인재 검색·면접 제안, W4 공지·FAQ, W5 상품·쿠폰 조회 — 사용자가 요청할 때

## 완료
- 2026-10-15 하네스 정비: 편집 후 lint 훅을 앱 단위·셸 없이·warning 0 기준으로, `.env` 읽기 차단을 하위 폴더까지, 앱 더미 env 커밋 허용, `_doc/`·`styles/private/` git 제외, 루트 CLAUDE.md 작성, reviewer에 비공개 자료 유출 검사 추가, 진행 기록을 이 파일로 통합
- 2026-10-15 이전: 참고 자료 정리 (세부: `_doc/sample-guide_v1/CLAUDE.md` 6장)

## 결정 사항
- 2026-10-15 mobile 전에 웹(front) 기능부터: 기업 회원 홈 시안이 PC용이고 모바일 시안은 아직 없음
- 2026-10-15 화면 틀은 `section.ly-contents > div.cont-block-inner`, 헤더 종류는 `meta.layout.pageType`: 비공개 스타일과 클래스 이름이 같아야 `VITE_STYLE`만 바꿔 두 스타일을 오갈 수 있음
- 2026-10-15 앱의 API 주소·결과 코드는 일반적인 이름으로 새로 정한다 (예: `/api/v1/item/...`, 성공 `0000`, 토큰 만료 `AUTH002`): 참고 자료의 주소·코드를 그대로 쓰면 출처를 짐작할 수 있음. 2부는 front부터, `feat/front-app` 브랜치에서
- 2026-10-15 참고 자료의 원본 lockfile은 쓰지 않는다: `package.json` 범위로 새로 설치하고 lockfile을 새로 만든다. 범위 내 최신에서 빌드가 깨지는 패키지만 버전을 고정한다 (front의 vuetify 3.3.6)
- 2026-10-15 저장소는 퍼블릭이 될 수 있다 → 앱 코드는 참고 자료를 보고 직접 작성. 참고 자료(`_doc/`)와 비공개 스타일(`apps/*/src/styles/private/`)은 git 제외. 한 번이라도 커밋하면 기록에 남으므로 처음부터 넣지 않는다. 커밋되는 글에는 참고 자료의 출처를 짐작할 표현을 쓰지 않는다
- 2026-10-15 CSS는 두 벌: 비공개 스타일(로컬 확인용, 제외)과 공개 스타일(직접 작성, 커밋). 클래스 이름을 같게 해서 화면 코드는 하나로. `.env.local`의 `VITE_STYLE=private`으로 전환, `private/`이 없으면 `public/`
- 2026-10-15 참고 자료의 10~13단계는 진행하되 결과물(문서, 리허설 앱)은 `_doc/` 안에만 둔다: 직접 쓴 문서라도 실제 API 주소·결과 코드·코드 구조가 들어가 출처를 짐작할 수 있음. 공개 문서는 2부에서 `apps/` 기준으로 README에 새로 쓴다
- 2026-10-15 앱 구조는 도구 없는 모노레포 `apps/{front,admin,mobile}`: 앱마다 lockfile·매니저가 달라(npm/pnpm) workspaces 안 씀
- 2026-10-15 앱의 `.env`, `.env.dev/stg/prd`는 더미 값으로 커밋: clone 후 바로 실행되게. 실제 값은 `.env.local`에만
- 2026-10-15 편집 후 lint 훅은 고친 파일 하나만 검사, eslint 없으면 막지 않고 알림만: 전체 lint는 느리고, 설치 전 단계에서 편집마다 막지 않도록
