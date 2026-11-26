# 채용 서비스 개발 실험

## 프로젝트
- 한 줄 설명: 채용 서비스 프론트엔드 3종(PC 웹, 관리자, 모바일 웹)을 직접 작성하는 실험 저장소. **퍼블릭으로 바뀔 수 있다**
- 스택: Vue 3 + Vite 4 + Vuetify 3 + Pinia + axios (JavaScript). 백엔드 없음 → 개발 모드에서 MSW로 API 흉내
- 구조: 도구 없는 모노레포. `apps/` 아래 앱마다 독립 프로젝트 (workspaces 안 씀, lockfile·패키지 매니저 앱별)
- 패키지 매니저: 앱별로 고정 — 다른 매니저로 설치하지 말 것

| 앱 | 폴더 | 패키지 매니저 |
|---|---|---|
| PC 웹 | `apps/front` | npm 11.19.0 |
| 관리자 | `apps/admin` | pnpm 11 |
| 모바일 웹 | `apps/mobile` | npm 11.19.0 |

Node 24.21.0. 개발 포트: front 8080, admin 8090, mobile 8100. 진행 상황은 `progress.md` 참고.

## 비공개 참고 자료와 공개 범위
`_doc/`에 비공개 참고 자료가 있다 (git 제외). **참고만 하고 코드는 직접 작성한다.**

| 무엇 | 위치 | git |
|---|---|---|
| 비공개 참고 자료 | `_doc/` | 제외 |
| 앱 코드 | `apps/*` | 커밋 |
| 비공개 스타일 (참고 자료의 CSS, 로컬 확인용) | `apps/*/src/styles/private/` | 제외 |
| 공개 스타일 (직접 작성, 같은 클래스 이름) | `apps/*/src/styles/public/` | 커밋 |

- 참고 자료에서 가져와도 되는 것: 패키지 버전, 폴더 구조, 설계 방식(3층 API, 응답 형식, 인증 흐름), `.env` 키 이름(값은 더미)
- 어느 CSS를 쓸지는 `.env.local`의 `VITE_STYLE=private`으로 고른다. `private/`이 없으면 `public/`을 쓴다 (clone해도 바로 실행됨)
- 커밋되는 파일(코드, 주석, 문서, 커밋 메시지)에는 참고 자료의 출처를 짐작할 수 있는 표현을 쓰지 않는다

## 명령어
앱 폴더 안에서 실행한다. 앱별 세부 명령은 `apps/{앱}/CLAUDE.md`
- 개발 서버: `npm run dev` (admin은 `pnpm dev`)
- 테스트: front만 `npm run test` (Vitest 0.34, Vite 4에 맞춘 버전이라 올리지 말 것). admin·mobile은 없음
- 린트: `npm run lint` (admin은 `pnpm lint`). 기준: error 0, warning 0. 타입체크 없음 (JavaScript)

## 구조
- `apps/front`, `apps/admin`, `apps/mobile`: 앱 (각자 `CLAUDE.md`를 둔다)
- `.claude/hooks/`: 세션 정보, 위험 명령 확인(대량 삭제·강제 푸시 등은 승인 창, `.env` 출력은 차단), 편집 후 lint (고친 파일이 속한 앱의 eslint로 그 파일만 검사)
- `progress.md`: 저장소 전체의 유일한 진행 기록

앱별 `CLAUDE.md`에 적을 것: 스택·버전, 패키지 매니저와 설치 명령, dev·lint·build 명령, 인증 방식, CSS 전환 방법

## 하지 말 것
- 요청받지 않은 파일 추가 금지. 의존성 추가·lockfile 변경이 필요하면 패키지·버전·이유를 먼저 보여주고 승인받은 뒤 한다
- 테스트를 지우거나 skip 처리해서 통과시키지 말 것
- `.env`, 키, 토큰을 읽거나 출력하지 말 것. 앱의 `.env`, `.env.dev/stg/prd`에는 더미 값(`xxx`, `localhost`)만 넣어 커밋한다. 실제 값은 `.env.local`에만. 예외: `reviewer`는 더미 값인지 확인하려고 앱 env의 diff를 볼 수 있다
- **`_doc/`의 코드·CSS·lockfile을 커밋 대상 파일에 복사하지 말 것.** 참고 자료의 CSS는 `src/styles/private/`에만. 한 번 커밋하면 지워도 기록에 남는다
- 회사·서비스 이름, 실제 도메인·IP, 키 값, 사람 이름을 넣지 말 것. 비공개 스타일로 찍은 화면 스크린샷을 커밋하지 말 것
- 앱의 패키지 매니저를 바꾸거나 lockfile을 함부로 갱신하지 말 것 (`npm update`, `npm audit fix`, `@latest` 금지)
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
