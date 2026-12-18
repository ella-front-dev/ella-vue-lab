# apps/front (PC 웹)

## 스택
Vue 3.3 + Vite 4 + Vuetify 3.3.6 + Pinia 2 + vue-router 4 + axios 1, MSW 2 (개발 모드 API 흉내). JavaScript

## 명령 (이 폴더에서, npm 11.19.0만 사용)
- 설치: `npm ci` (lockfile 갱신 금지)
- 개발 서버: `npm run dev` (http://localhost:8080, `--mode dev`, MSW 켜짐. `VITE_USE_MSW=N`이면 끔)
- 테스트: `npm run test` (Vitest 0.34.6, 한 번 실행), `npm run test:watch`. 테스트 파일은 `src/**/*.test.js`. 컴포넌트 테스트는 파일 맨 위에 `// @vitest-environment jsdom` + `@vue/test-utils`
- 린트: `npm run lint` (error 0, warning 0)
- 빌드: `npm run build` (prd), `build:dev`, `build:stg`

## 구조
- `src/api/useAxios.js` → `src/composable/actions/*` → 화면. 응답 `{ code, msg, data }`, 성공 `0000`
- `src/end-point/`: API 주소, `src/paths/routingPath.js`: 화면 주소, `src/routes/`: 라우터·가드
- `src/mocks/`: MSW. 콘솔 `__mock.scenario(name)`, `__mock.bizCase(name)`, `__mock.expire()`, `__mock.reset()`
- 연습장(Vue Lab): `/` 실험 목록, `/lab/:slug` 실험 기록, `/samples` 샘플 목록(`src/lab/`, `pages/lab/`, 라우트 `meta.lab`이면 App.vue가 연습장 틀로 그림). 샘플은 둘: 채용 공고 샘플 `/samples/jobs`(메인·로그인·공고), 기업 홈 샘플 `/samples/biz`(로그인 전 기업 화면·기업 홈). 주소는 `routingPath.js`, 예전 주소(`/job/...`, `/samples/ats/...`)는 redirect. 누르면 아무 일도 없는("준비 중") 버튼·메뉴는 두지 않는다
- 채용 공고 샘플: 메인, 로그인(`/samples/jobs/login`), 공고 목록·상세, 등록·수정(`/samples/jobs/regist?jobId=`). 삭제는 상세에서. 헤더는 공고 목록·공고 등록·로그인/로그아웃
- 기업 홈(`/samples/biz/home`, 기업 회원만, 기업 홈 샘플에서 로그인하면 이동. 헤더는 로고·로그아웃만): `pages/biz/BizHome.vue` + 영역별 `components/biz/home/`. API `/v1/biz/{company,jobs,drafts,resumes,jobs/:id/repost,jobs/:id/publish}`, `/v1/{notices,faqs}`. 화면은 원본 데이터를 받아 `biz-home` 순수 함수로 배너·현황·최근 일자리·탭·컨설턴트·인재·코치마크를 정한다(`BizHome.vue`). 갈 화면이 없는 버튼·항목은 그리지 않는다(`targets.js`의 `hasTarget`·`targetAttrs`)
- 기업 홈 MSW 데이터: 공고(`mocks/db.js`)에 상품·결제·검수·예약·게재 일시·등록 경로·담당자·근무 지역·입금 정보, 회사·임시저장·이력서 원본은 `mocks/bizDb.js`. `jobs?status=ALL&size=0`(전부), `POST jobs/:id/publish`(예약 공고 즉시 게재). 배너 등 상황은 콘솔 `__mock.bizCase('deposit')` (목록·설명은 `mocks/bizCase.js`, 저장 데이터는 그대로 두고 `/v1/biz/*` 응답만 바꾼다). 공고 데이터는 한 번 저장되면 그날 날짜로 굳으므로, 이 데이터가 추가되기 전에 저장했거나 날이 바뀌어 입금 기한·예약일이 지났으면 `__mock.reset()`
- 기업 홈 로직: `src/composable/utils/biz-home/` 순수 함수(배너, 영업허가증, 최근 일자리, 일자리 탭, 컨설턴트, 인재, 코치마크, 집계). 날짜는 `now`, 무작위는 `random`을 인자로 받는다. 미정 값은 `config.js`, 문구는 `messages.js`, 이동할 화면은 `targets.js`(없는 화면은 `null`). 테스트는 같은 폴더 `__tests__/`. 코치마크 저장(쿠키·sessionStorage)도 `coachmark.js`
- 공고 상태(MSW): `OPEN` 진행 중, `WAIT` 대기, `CLOSED` 마감. 공개 목록에는 진행 중만. 예전에 저장된 MSW 데이터는 전부 진행 중으로 보이니 콘솔에서 `__mock.reset()`
- 로그인 전 기업 화면(`/samples/biz`, `pages/biz/BizGuest.vue` + `components/biz/guest/`): 비로그인만 보임(로그인 상태면 기업 회원은 기업 홈, 그 외는 채용 공고 샘플 메인). 기업 홈에 로그인 없이 가면 이 화면으로 온다(`redirect` 쿼리). 로그인 폼·간편 로그인(MSW `POST /v1/login/social`)은 `composable/utils/useLoginForm.js`를 `LoginPage`와 같이 씀. 고정 문구는 `composable/utils/biz-guest.js`
- 라우트 `meta.companyOnly`: 기업 회원만 (가드가 확인)
- 레이아웃: `src/components/layout/PageLayout.vue` 하나. 라우트 `meta.layout.pageType`으로 헤더 종류 결정 (`main` 기본·채용 공고 샘플, `biz` 기업 홈 샘플(로고·로그아웃), `common` 로고만, `none` 헤더·푸터 없음)
- 화면 틀: `<section class="ly-contents 화면이름-page"><div class="cont-block-inner">…</div></section>`. 화면 전용 클래스는 비공개 스타일에 같은 이름이 없는지 확인하고 쓴다 (겹치면 `VITE_STYLE=private`에서 엉뚱한 스타일이 입혀짐)
- 전역 컴포넌트: `src/components/common/` (AlertComp, SpinnerComp, MaintenanceView). 알림은 `alertUtil.showAlert()`, 로딩은 `useCommonStore().setLoading()`
- **기반 기능** (새로 만들기 전에 먼저 확인, 상세와 레시피는 `../../docs/foundation.md`)
  - 공통 컴포넌트 `src/ds/`(칩·대화상자·말풍선·메뉴 포함, 기업 홈에서 먼저 씀. 다른 화면의 `v-chip`·`v-dialog`는 아직 그대로): 밖(`@/`·Vuetify·pinia·router·axios)을 import하지 않고, 화면은 `@ds`로만 쓴다(import 경계만 lint가 막음). 값은 `--ds-*` 토큰, 클래스는 `ds-` 접두사(이 둘은 지침)
  - API 재시도 `src/api/retry.js`: `useAxios.call()`을 거치면 GET만 자동 재시도(최대 2회). POST 등은 하지 않음
  - 전역 에러 보고 `composable/utils/errorReporter.js`: 처리 안 된 에러만 받는다. 이미 처리한 에러의 메시지는 호출 지점이 정함(`showFail(result, fallback)`)
  - 청크 로드 복구 `composable/utils/chunkRecovery.js`: 이동 중 화면 파일 로드 실패 시 한 번 새로고침

## 인증
로그인 시 액세스·리프레시 토큰을 Pinia(persist)에 저장. API가 401+AUTH002면 재발급 1회 후 재시도, 실패하면 로그아웃 후 로그인 화면. `meta.requiresAuth` 화면은 가드가 토큰을 확인한다.
테스트 계정(MSW): `user01`(개인) / `biz01`·`biz02`(기업), 비밀번호 `test1234`. 개발 모드(MSW)에서는 로그인 화면에 `biz01`/`test1234`가 미리 채워진다(운영 빌드에는 없음). 공고 수정·삭제는 작성자 본인만 (`ownerId`). 예전에 저장된 MSW 데이터는 전부 biz01 것으로 보이니, biz02 공고를 보려면 콘솔에서 `__mock.reset()`

## CSS 전환
`.env.local`에 `VITE_STYLE=private`이고 `src/styles/private/main.css`가 있으면 그것을, 아니면 `src/styles/public/main.css`를 쓴다.
- 공개 스타일은 비공개 스타일과 파일 나눔(`base`, `layout`, `component`, 페이지별)과 레이아웃 클래스 이름(`wrapper`, `header`, `header-top`, `logo`, `ly-container`, `ly-contents`, `cont-block-inner`, `footer` 등)을 같게 둔다
- 비공개 스타일이 참조하는 이미지·폰트는 `src/styles/private/assets/`에 대체 파일로 둔다 (git 제외)
- **CSS 변수 이름은 비공개 스타일과 같다** (`--primary-blue-900`, `--cool-gray-600`, `--text-14`, `--radius-12` …). 공개 `base.css`는 이름만 같고 값은 따로
- **공통 컴포넌트 클래스도 비공개 스타일과 같은 이름**을 Vuetify 컴포넌트에 붙여 쓴다. 공개용 정의는 `public/component.css`
  - 버튼 `<v-btn class="btn _primary _size40" variant="flat">` (`_secondary` `_white` `_gray`, `_size40/36/32`, `_round`)
  - 링크 `<v-btn class="btn-link _size12 _gray-600 no-line _arrow" variant="text">`
  - 플래그 `<v-chip class="flag _primary" size="small">`
  - 글자 `title-20/18/16/14`, `txt-16/14/13/12`, `text-bold`, `text-primary-900`, `text-gray-900/600/500`
- `src/styles/shared/`: 어느 스타일이든 **항상** 불러오는 화면 배치(비공개 스타일에 없는, 시안으로 새로 만든 화면). 값은 쓰지 않고 변수만 쓴다 → private에서는 원본 값으로 그려진다. 지금은 기업 홈(`biz-home.css`)
