# 진행 상황

<!--
막는 실패: 세션이 바뀔 때마다 에이전트가 기억 없이 시작해서, 했던 일을 반복하거나 중간 결정을 잃는 것.
규칙: 세션 시작 시 읽고, 끝날 때 갱신한다. 최신 내용이 위로. 세션당 한 단위 작업.
이 파일이 저장소 전체의 유일한 진행 기록이다.
-->

## 현재 목표
1부: 비공개 참고 자료 보완(`_doc/` 안, 10~13단계) → 2부: `apps/` 직접 작성 → 3부: 기능 구현

## 다음 세션에서 이어갈 것
- **2부 front 완료** (2026-10-15, main 병합). 로그인·공고 목록·상세, 공개 CSS 최소. lint·build 통과, reviewer 차단 이슈 없음
  - API 설계: 응답 `{code,msg,data}`, 성공 `0000`, 인증 `/api/auth/v1/{login,logout,token/verify,token/refresh,system/status}`, 공고 `/api/job/v1/jobs(/:jobId)`·`/categories`. 401+AUTH002 → 재발급 1회 후 재시도
  - 후속(권장): `useAxios.js`에서 401 동시 발생 시 `expireSession()` 한 번만 실행되게, 재발급 요청에 timeout. 브라우저 화면 확인 안 함
  - 다음: admin 또는 mobile
- 1부 10~12단계 완료(10단계 브라우저 화면 확인만 보류: 회사 PC 보안으로 Chrome 자동 조작 불가). 13단계 마무리 남음. 세부는 `_doc/sample-guide/CLAUDE.md` 4·6장
- 이 PC: pnpm 11.28.2 설치함(2026-10-15). 네트워크가 매우 느림. npm·pnpm 설치를 동시에 돌리지 말 것 (같은 폴더 동시 설치로 실패한 적 있음)
- 1부 작업물(문서, 리허설 앱 `_doc/rehearsal/*`)은 전부 `_doc/` 안에만 둔다

## 할 일 — 1부 (`_doc/` 안, 커밋 안 함)
- [x] 10단계 MSW: 작성·lint·build·API 시험 완료 (브라우저 확인 보류)
- [x] 11단계 개발 문서("새 화면 추가하는 법"), 전체 개요 — front 문서대로 화면 추가해 검증
- [x] 12단계 리허설: 가이드 재조립 결과가 리허설 앱과 동일
- [ ] 13단계 마무리: 링크·용어 통일, 재점검

## 할 일 — 2부 (`apps/`, 커밋)
- [x] 시작 전 결정: API 주소·결과 코드를 일반적인 이름으로 바꾼다 (2026-10-15)
- [ ] `apps/front` 세팅: 참고 자료와 같은 버전의 `package.json`(직접 작성, lockfile은 새로 생성), vite·eslint 설정, 더미 env, CSS 전환(`styles/private` ↔ `styles/public`), 앱 `CLAUDE.md`
- [ ] `apps/front` 뼈대: 진입점, 라우터·가드, Pinia, API 3층 구조, 알림·로딩 (참고 자료 front 03~07, 직접 작성)
- [ ] `apps/front` MSW: 서버별 핸들러, 메모리 DB, 시나리오 전환 (요구사항: `_doc/sample-guide/CLAUDE.md` 5장)
- [ ] `apps/front` 화면 예제: 목록·상세·등록·팝업·로그인 (참고 자료 front 09)
- [ ] 공개 스타일(`styles/public`): 같은 클래스 이름으로 직접 작성
- [ ] `apps/mobile`, `apps/admin` 같은 방식으로
- [ ] 공개 문서는 README에: 루트 README(개요), 앱별 README(실행법, MSW 사용법, 새 화면 추가하는 법)

## 할 일 — 3부
- [ ] 기능 구현 계획 수립

## 완료
- 2026-10-15 하네스 정비: 편집 후 lint 훅을 앱 단위·셸 없이·warning 0 기준으로, `.env` 읽기 차단을 하위 폴더까지, 앱 더미 env 커밋 허용, `_doc/`·`styles/private/` git 제외, 루트 CLAUDE.md 작성, reviewer에 비공개 자료 유출 검사 추가, 진행 기록을 이 파일로 통합
- 2026-10-15 이전: 참고 자료 정리 (세부: `_doc/sample-guide/CLAUDE.md` 6장)

## 결정 사항
- 2026-10-15 앱의 API 주소·결과 코드는 일반적인 이름으로 새로 정한다 (예: `/api/v1/item/...`, 성공 `0000`, 토큰 만료 `AUTH002`): 참고 자료의 주소·코드를 그대로 쓰면 출처를 짐작할 수 있음. 2부는 front부터, `feat/front-app` 브랜치에서
- 2026-10-15 참고 자료의 원본 lockfile은 쓰지 않는다: `package.json` 범위로 새로 설치하고 lockfile을 새로 만든다. 범위 내 최신에서 빌드가 깨지는 패키지만 버전을 고정한다 (front의 vuetify 3.3.6)
- 2026-10-15 저장소는 퍼블릭이 될 수 있다 → 앱 코드는 참고 자료를 보고 직접 작성. 참고 자료(`_doc/`)와 비공개 스타일(`apps/*/src/styles/private/`)은 git 제외. 한 번이라도 커밋하면 기록에 남으므로 처음부터 넣지 않는다. 커밋되는 글에는 참고 자료의 출처를 짐작할 표현을 쓰지 않는다
- 2026-10-15 CSS는 두 벌: 비공개 스타일(로컬 확인용, 제외)과 공개 스타일(직접 작성, 커밋). 클래스 이름을 같게 해서 화면 코드는 하나로. `.env.local`의 `VITE_STYLE=private`으로 전환, `private/`이 없으면 `public/`
- 2026-10-15 참고 자료의 10~13단계는 진행하되 결과물(문서, 리허설 앱)은 `_doc/` 안에만 둔다: 직접 쓴 문서라도 실제 API 주소·결과 코드·코드 구조가 들어가 출처를 짐작할 수 있음. 공개 문서는 2부에서 `apps/` 기준으로 README에 새로 쓴다
- 2026-10-15 앱 구조는 도구 없는 모노레포 `apps/{front,admin,mobile}`: 앱마다 lockfile·매니저가 달라(npm/pnpm) workspaces 안 씀
- 2026-10-15 앱의 `.env`, `.env.dev/stg/prd`는 더미 값으로 커밋: clone 후 바로 실행되게. 실제 값은 `.env.local`에만
- 2026-10-15 편집 후 lint 훅은 고친 파일 하나만 검사, eslint 없으면 막지 않고 알림만: 전체 lint는 느리고, 설치 전 단계에서 편집마다 막지 않도록
