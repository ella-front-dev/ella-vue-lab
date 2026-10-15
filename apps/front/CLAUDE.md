# apps/front (PC 웹)

## 스택
Vue 3.3 + Vite 4 + Vuetify 3.3.6 + Pinia 2 + vue-router 4 + axios 1, MSW 2 (개발 모드 API 흉내). JavaScript

## 명령 (이 폴더에서, npm 11.19.0만 사용)
- 설치: `npm ci` (lockfile 갱신 금지)
- 개발 서버: `npm run dev` (http://localhost:8080, `--mode dev`, MSW 켜짐. `VITE_USE_MSW=N`이면 끔)
- 린트: `npm run lint` (error 0, warning 0)
- 빌드: `npm run build` (prd), `build:dev`, `build:stg`

## 구조
- `src/api/useAxios.js` → `src/composable/actions/*` → 화면. 응답 `{ code, msg, data }`, 성공 `0000`
- `src/end-point/`: API 주소, `src/paths/routingPath.js`: 화면 주소, `src/routes/`: 라우터·가드
- `src/mocks/`: MSW. 콘솔 `__mock.scenario(name)`, `__mock.expire()`, `__mock.reset()`
- 화면: 메인, 로그인, 공고 목록·상세, 등록·수정(`/job/regist?jobId=`, 기업 회원만). 삭제는 상세에서

## 인증
로그인 시 액세스·리프레시 토큰을 Pinia(persist)에 저장. API가 401+AUTH002면 재발급 1회 후 재시도, 실패하면 로그아웃 후 로그인 화면. `meta.requiresAuth` 화면은 가드가 토큰을 확인한다.
테스트 계정(MSW): `user01` / `biz01`, 비밀번호 `test1234`

## CSS 전환
`.env.local`에 `VITE_STYLE=private`이고 `src/styles/private/main.css`가 있으면 그것을, 아니면 `src/styles/public/main.css`를 쓴다.
