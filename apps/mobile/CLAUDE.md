# apps/mobile (모바일 웹)

## 스택
Vue 3.3 + Vite 4 + Vuetify 3.3.6 + Pinia 2 + vue-router 4 + axios 1, MSW 2 (개발 모드 API 흉내). JavaScript. front와 같은 구성

## 명령 (이 폴더에서, npm 11.19.0만 사용)
- 설치: `npm ci` (lockfile 갱신 금지)
- 개발 서버: `npm run dev` (http://localhost:8100, `--mode dev`, MSW 켜짐. `VITE_USE_MSW=N`이면 끔)
- 린트: `npm run lint` (error 0, warning 0). 테스트 없음
- 빌드: `npm run build` (prd), `build:dev`, `build:stg`

## 환경 변수
`.env`, `.env.dev/stg/prd`는 더미 값만 커밋한다. 실제 값은 `.env.local`에만.

## CSS 전환
front와 같다. `.env.local`에 `VITE_STYLE=private`이고 `src/styles/private/main.css`가 있으면 그것을, 아니면 `src/styles/public/main.css`를 쓴다 (스타일은 뼈대 단계에서 추가).

## 상태
환경 세팅만 끝난 상태. 뼈대(라우터, 인증, MSW, 레이아웃, 로그인·홈·404)는 다음 단계.
