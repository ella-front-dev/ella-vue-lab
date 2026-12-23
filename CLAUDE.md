# 채용 서비스 개발 실험

## 프로젝트
- 한 줄 설명: 채용 서비스 프론트엔드(PC 웹)를 직접 작성하는 실험 저장소이자 Vue 연습장. **퍼블릭으로 바뀔 수 있다**
- 스택: Vue 3.3 + Vite 4 + ella-ds(`@ella-ds/vue`·`css`·`tokens`) + Pinia 2 + vue-router 4 + axios 1, MSW 2 (개발 모드 API 흉내). TypeScript(strict, `vue-tsc`). 백엔드 없음
- 패키지 매니저: pnpm 11.22.0 (package.json의 packageManager) — 다른 매니저로 설치하지 말 것
- Node 24.21.0. 개발 포트 8080. 진행 상황은 `progress.md` 참고

## 비공개 참고 자료와 공개 범위
`_doc/`에 비공개 참고 자료가 있다 (git 제외). **참고만 하고 코드는 직접 작성한다.**

| 무엇 | 위치 | git |
|---|---|---|
| 비공개 참고 자료 | `_doc/` | 제외 |
| 앱 코드 | `src/` | 커밋 |
| 화면 스타일 (직접 작성) | `src/styles/` | 커밋 |

- 참고 자료에서 가져와도 되는 것: 패키지 버전, 폴더 구조, 설계 방식(3층 API, 응답 형식, 인증 흐름), `.env` 키 이름(값은 더미)
- 커밋되는 파일(코드, 주석, 문서, 커밋 메시지)에는 참고 자료의 출처를 짐작할 수 있는 표현을 쓰지 않는다

## 명령어
- 설치: `pnpm install --frozen-lockfile` (lockfile 갱신 금지)
- 개발 서버: `pnpm dev` (http://localhost:8080, `--mode dev`, MSW 켜짐. `VITE_USE_MSW=N`이면 끔)
- 테스트: `pnpm test` (Vitest 0.34.6, Vite 4에 맞춘 버전이라 올리지 말 것), `pnpm test:watch`. 테스트 파일은 `src/**/*.test.ts`. 컴포넌트 테스트는 파일 맨 위에 `// @vitest-environment jsdom` + `@vue/test-utils`
- 타입체크: `pnpm check-types` (`vue-tsc --noEmit`, strict). 기준: 에러 0
- 린트: `pnpm lint` (.vue·.ts·.js). 기준: error 0, warning 0
- 빌드: `pnpm build` (prd), `build:dev`, `build:stg`

## 구조
- `src/api/useAxios.ts` → `src/composable/actions/*` → 화면. 응답 `{ code, msg, data }`, 성공 `0000`
- `src/end-point/`: API 주소, `src/paths/routingPath.ts`: 화면 주소, `src/routes/`: 라우터·가드
- `src/types/`: 공고·회사·이력서·인증·API 응답(`ApiResponse<T>`) 타입과 라우트 meta 타입. `env.d.ts`: `import.meta.env`(VITE_*)와 `*.vue` 모듈 선언
- `src/mocks/`: MSW. 콘솔 `__mock.scenario(name)`, `__mock.bizCase(name)`, `__mock.expire()`, `__mock.reset()`
- 연습장(Vue Lab): `/` 실험 목록, `/lab/:slug` 실험 기록(`src/lab/`, `pages/lab/`, 라우트 `meta.lab`이면 App.vue가 연습장 틀로 그림). 상단 "샘플" 탭은 바로 샘플 메인으로 간다
- 샘플은 채용 서비스 하나: 메인 `/samples`, 로그인 `/samples/login`, 공고 `/samples/jobs/...`, 기업 화면 `/samples/biz`(로그인 전)·`/samples/biz/home`. 주소는 `routingPath.ts`, 예전 주소(`/job/...`, `/samples/ats/...`, `/samples/jobs`, `/samples/jobs/login`)는 redirect. 누르면 아무 일도 없는("준비 중") 버튼·메뉴는 두지 않는다
- 헤더 하나(`HeaderLayout.vue`): 공고 목록, 기업 회원이면 공고 등록·기업 홈, 아니면 기업 회원(로그인 전 기업 화면), 로그인/로그아웃. 공고 등록·수정은 `/samples/jobs/regist?jobId=`, 삭제는 상세에서
- 기업 홈(`/samples/biz/home`, 기업 회원만, 로그인 전 기업 화면에서 로그인하면 이동): `pages/biz/BizHome.vue`가 기능 폴더 `features/biz-home/*`의 부품을 배치. API `/v1/biz/{company,jobs,drafts,resumes,jobs/:id/repost,jobs/:id/publish}`, `/v1/{notices,faqs}`. 화면은 원본 데이터를 받아 `biz-home` 순수 함수로 배너·현황·최근 일자리·탭·컨설턴트·인재·코치마크를 정한다(`BizHome.vue`). 갈 화면이 없는 버튼·항목은 그리지 않는다(`targets.ts`의 `hasTarget`·`targetAttrs`)
- 기업 홈 MSW 데이터: 공고(`mocks/db.ts`)에 상품·결제·검수·예약·게재 일시·등록 경로·담당자·근무 지역·입금 정보, 회사·임시저장·이력서 원본은 `mocks/bizDb.ts`. `jobs?status=ALL&size=0`(전부), `POST jobs/:id/publish`(예약 공고 즉시 게재). 배너 등 상황은 콘솔 `__mock.bizCase('deposit')` (목록·설명은 `mocks/bizCase.ts`, 저장 데이터는 그대로 두고 `/v1/biz/*` 응답만 바꾼다). 공고 데이터는 한 번 저장되면 그날 날짜로 굳으므로, 이 데이터가 추가되기 전에 저장했거나 날이 바뀌어 입금 기한·예약일이 지났으면 `__mock.reset()`
- 기업 홈 기능 폴더 `src/features/biz-home/`: 기능마다 컴포넌트 + 순수 함수 + `__tests__/` + README(무엇을·왜·어떻게 검증). `job-summary`(집계·탭·최근 일자리), `banner`, `coachmark`, `talent`, `company`(컨설턴트·영업허가증), `board`, `partial-load`(부분 실패 처리), `shared`(config·messages·text·rules·targets, 테스트 fixtures). 날짜는 `now`, 무작위는 `random`을 인자로 받는다. 미정 값은 `config.ts`, 문구는 `messages.ts`, 이동할 화면은 `targets.ts`(없는 화면은 `null`). 코치마크 저장(쿠키·sessionStorage)도 `coachmark.ts`
- 공고 상태(MSW): `OPEN` 진행 중, `WAIT` 대기, `CLOSED` 마감. 공개 목록에는 진행 중만. 예전에 저장된 MSW 데이터는 전부 진행 중으로 보이니 콘솔에서 `__mock.reset()`
- 로그인 전 기업 화면(`/samples/biz`, `pages/biz/BizGuest.vue` + `features/biz-guest/`(login, banner)): 비로그인과 개인 회원에게 보임(기업 회원은 기업 홈으로). 기업 홈에 로그인 없이 가면 이 화면으로 온다(`redirect` 쿼리). 로그인 폼·간편 로그인(MSW `POST /v1/login/social`)은 `composable/utils/useLoginForm.ts`를 `LoginPage`와 같이 씀. 고정 문구는 `features/biz-guest/content.ts`
- 라우트 `meta.companyOnly`: 기업 회원만 (가드가 확인)
- 레이아웃: `src/components/layout/PageLayout.vue` 하나. 라우트 `meta.layout.pageType`으로 헤더 종류 결정 (`main` 기본, `common` 로고만, `none` 헤더·푸터 없음)
- 화면 틀: `<section class="ly-contents 화면이름-page"><div class="cont-block-inner">…</div></section>`
- 전역 컴포넌트: `src/components/common/` (AlertComp, SpinnerComp, MaintenanceView). 알림은 `alertUtil.showAlert()`, 로딩은 `useCommonStore().setLoading()`
- **화면 디자인 기준**: 여백·색·글자 위계는 `docs/design-rules.md`를 따른다
- **기반 기능** (새로 만들기 전에 먼저 확인, 상세와 레시피는 `docs/foundation.md`)
  - 공통 컴포넌트 `src/ds/`(ella-ds에 아직 없는 탭·말풍선·캐러셀 등): 밖(`@/`·pinia·router·axios)을 import하지 않고, 화면은 `@ds`로만 쓴다(import 경계만 lint가 막음). 값은 `--ds-*` 토큰, 클래스는 `ds-` 접두사(이 둘은 지침)
  - API 재시도 `src/api/retry.ts`: `useAxios.call()`을 거치면 GET만 자동 재시도(최대 2회). POST 등은 하지 않음
  - 전역 에러 보고 `composable/utils/errorReporter.ts`: 처리 안 된 에러만 받는다. 이미 처리한 에러의 메시지는 호출 지점이 정함(`showFail(result, fallback)`)
  - 청크 로드 복구 `composable/utils/chunkRecovery.ts`: 이동 중 화면 파일 로드 실패 시 한 번 새로고침
- `.claude/hooks/`: 세션 정보, 위험 명령 확인(대량 삭제·강제 푸시 등은 승인 창, `.env` 출력은 차단), 편집 후 lint (고친 코드 파일만 eslint로 검사)
- `progress.md`: 저장소 전체의 유일한 진행 기록

## 인증
로그인 시 액세스·리프레시 토큰을 Pinia(persist)에 저장. API가 401+AUTH002면 재발급 1회 후 재시도, 실패하면 로그아웃 후 로그인 화면. `meta.requiresAuth` 화면은 가드가 토큰을 확인한다.
테스트 계정(MSW): `user01`(개인) / `biz01`·`biz02`(기업), 비밀번호 `test1234`. 개발 모드(MSW)에서는 로그인 화면에 `biz01`/`test1234`가 미리 채워진다(운영 빌드에는 없음). 공고 수정·삭제는 작성자 본인만 (`ownerId`). 예전에 저장된 MSW 데이터는 전부 biz01 것으로 보이니, biz02 공고를 보려면 콘솔에서 `__mock.reset()`

## 스타일
`src/styles/main.css` 하나가 공통·레이아웃·페이지별 CSS를 모두 불러온다.
- 레이아웃 클래스: `wrapper`, `header`, `header-top`, `logo`, `ly-container`, `ly-contents`, `cont-block-inner`, `footer` 등. 글자 `title-20/18/16/14`, `txt-16/14/13/12`
- 버튼·배지·카드 같은 일반 부품은 ella-ds 컴포넌트를 쓴다. 화면 배치와 업무 전용 부품만 여기서 그린다

## 하지 말 것
- 요청받지 않은 파일 추가 금지. 의존성 추가·lockfile 변경이 필요하면 패키지·버전·이유를 먼저 보여주고 승인받은 뒤 한다
- 테스트를 지우거나 skip 처리해서 통과시키지 말 것
- `.env`, 키, 토큰을 읽거나 출력하지 말 것. `.env`, `.env.dev/stg/prd`에는 더미 값(`xxx`, `localhost`)만 넣어 커밋한다. 실제 값은 `.env.local`에만. 예외: `reviewer`는 더미 값인지 확인하려고 env의 diff를 볼 수 있다
- **`_doc/`의 코드·CSS·lockfile을 커밋 대상 파일에 복사하지 말 것.** 한 번 커밋하면 지워도 기록에 남는다
- 회사·서비스 이름, 실제 도메인·IP, 키 값, 사람 이름을 넣지 말 것
- 패키지 매니저를 바꾸거나 lockfile을 함부로 갱신하지 말 것 (`pnpm update`, `pnpm audit --fix`, `@latest` 금지)
- 커밋 메시지·PR 설명에 `Co-Authored-By`, "Generated with" 같은 AI 표기를 넣지 말 것

## 작업 방식
- 큰 작업은 먼저 계획을 보여주고 승인받은 뒤 구현한다
- 여러 세션에 걸친 작업은 `progress.md`를 먼저 읽고, 끝날 때 갱신한다
- 구현 후에는 `reviewer` 서브에이전트로 검토받는다

## 이 규칙들이 지켜지는 방식
위 규칙 중 **강제**는 훅·설정이 막아 주고, **지침**은 에이전트가 따르기만 하는 것이라 어길 수 있다.
지침을 반드시 지켜야 한다면 훅으로 올리고, 강제할 수 없고 지켜지지도 않는 규칙은 지운다.

| 규칙 | 수단 | 구분 |
|---|---|---|
| `.env`·키 읽기와 출력 금지 | `settings.json` deny, `block-dangerous` 훅 | 강제 |
| 대량 삭제·강제 푸시·`reset --hard` | `block-dangerous` 훅 (승인 창) | 강제 (사람 승인) |
| 커밋 작성자 설정, 키·`.env`·금지어 커밋 방지 | `check-commit` 훅 | 강제 |
| 이메일·허용 밖 도메인·IP·전화번호 형태 | `check-commit` 훅 (승인 창) | 강제 (사람 승인) |
| 커밋·PR에 AI 표기 금지 | `settings.json`의 `attribution` | 강제 (동작 미확인) |
| 편집 후 린트 통과 | `check-after-edit` 훅 | 강제 |
| `progress.md` 갱신, `reviewer` 호출, 계획 승인 | 이 문서 | 지침 |
| 출처·회사명이 드러나는 표현 금지 | `check-commit` 훅 + `.claude/forbidden-terms.local.txt` | 목록을 만들어야 강제 (아직 없음) |

금지어 목록은 `.claude/forbidden-terms.local.txt`에 직접 적는다 (형식은 `.claude/forbidden-terms.example.txt`, 이 파일은 git에서 제외된다).
