# apps/admin (관리자 웹)

## 스택
Vue 3.3 + Vite 4 + Vuetify 3.3.6 + Pinia 2 + vue-router 4 + axios 1, MSW 2 (개발 모드 API 흉내). JavaScript. front와 같은 구성

## 명령 (이 폴더에서, pnpm 11만 사용)
- 설치: `pnpm install --frozen-lockfile` (lockfile 갱신 금지)
- 개발 서버: `pnpm dev` (http://localhost:8090, `--mode dev`, MSW 켜짐. `VITE_USE_MSW=N`이면 끔)
- 린트: `pnpm lint` (error 0, warning 0). 테스트 없음
- 빌드: `pnpm build` (prd), `build:dev`, `build:stg`

## 환경 변수
`.env`, `.env.dev/stg/prd`는 더미 값만 커밋한다. 실제 값은 `.env.local`에만.

## CSS 전환
front와 같다. `.env.local`에 `VITE_STYLE=private`이고 `src/styles/private/main.css`가 있으면 그것을, 아니면 `src/styles/public/main.css`를 쓴다.

## 구조
- `src/api/useAxios.js` → `src/composable/actions/*` → 화면. 응답 `{ code, msg, data }`, 성공 `0000`
- `src/end-point/`: API 주소, `src/paths/routingPath.js`: 화면 주소, `src/routes/`: 라우터·가드(`meta.requiresAuth`)
- `src/mocks/`: MSW. 콘솔 `__mock.scenario(name)`, `__mock.expire()`, `__mock.reset()`
- 화면: 대시보드(`/`, 로그인 필요), 로그인(`/auth/login`), 404. 공고 관리는 아직 없다
- 레이아웃: `src/components/layout/PageLayout.vue` 하나. 라우트 `meta.layout.pageType`으로 결정 (`admin` 위 헤더+왼쪽 메뉴 기본, `none` 없음). 왼쪽 메뉴(`aside/AsideLayout.vue`)에서 없는 화면은 `showPreparing()`
- 화면 틀: `<section class="ly-contents 화면이름-page"><div class="cont-block-inner">…</div></section>`
- 전역 컴포넌트: `src/components/common/` (AlertComp, SpinnerComp, MaintenanceView). 알림은 `alertUtil.showAlert()`, 로딩은 `useCommonStore().setLoading()`

## 인증
자체 로그인 화면을 쓴다. 로그인 시 액세스·리프레시 토큰을 Pinia(persist)에 저장. API가 401+AUTH002면 재발급 1회 후 재시도, 실패하면 로그아웃 후 로그인 화면.
테스트 계정(MSW): `admin01` / 비밀번호 `test1234` (`lock01`은 잠긴 계정). 개발 모드(MSW)에서는 로그인 화면에 미리 채워진다(운영 빌드에는 없음). 세션 타이머·권한별 메뉴는 아직 없다.
