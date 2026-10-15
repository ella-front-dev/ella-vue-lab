# 진행 상황

<!--
막는 실패: 세션이 바뀔 때마다 에이전트가 기억 없이 시작해서, 했던 일을 반복하거나 중간 결정을 잃는 것.
규칙: 세션 시작 시 읽고, 끝날 때 갱신한다. 최신 내용이 위로. 세션당 한 단위 작업.
이 파일이 저장소 전체의 유일한 진행 기록이다.
-->

## 현재 목표
`apps/front`부터 **직접 작성** (`_doc/`의 비공개 참고 자료는 보기만, 그 코드·CSS 커밋 금지)

## 다음 세션에서 이어갈 것
- 하네스 정비 완료(2026-10-15). 다음은 **`apps/front` 세팅 계획을 사용자에게 보여 주고 승인받기**
- 참고: `_doc/sample-guide/front/steps/02~07`(버전·설정·구조), `front/reference/아키텍처.md`

## 할 일
- [ ] `apps/front` 세팅: 참고 자료와 같은 버전의 `package.json`(직접 작성, lockfile은 새로 생성), vite·eslint 설정, 더미 env, CSS 전환(`styles/private` ↔ `styles/public`), 앱 `CLAUDE.md`
- [ ] `apps/front` 뼈대: 진입점, 라우터·가드, Pinia, API 3층 구조, 알림·로딩 (참고 자료 front 03~07, 직접 작성)
- [ ] `apps/front` MSW: 서버별 핸들러, 메모리 DB, 시나리오 전환 (요구사항: `_doc/sample-guide/CLAUDE.md` 5장)
- [ ] `apps/front` 화면 예제: 목록·상세·등록·팝업·로그인 (참고 자료 front 09)
- [ ] 공개 스타일(`styles/public`): 같은 클래스 이름으로 직접 작성
- [ ] `apps/mobile`, `apps/admin` 같은 방식으로 (admin 전 pnpm 11 설치, 이 PC에 pnpm 없음)
- [ ] 기능 구현 계획 수립

## 완료
- 2026-10-15 하네스 정비: 편집 후 lint 훅을 앱 단위·셸 없이·warning 0 기준으로, `.env` 읽기 차단을 하위 폴더까지, 앱 더미 env 커밋 허용, `_doc/`·`styles/private/` git 제외, 루트 CLAUDE.md 작성, reviewer에 비공개 자료 유출 검사 추가, 진행 기록을 이 파일로 통합
- 2026-10-15 이전: 참고 자료 정리 (세부: `_doc/sample-guide/CLAUDE.md` 6장)

## 결정 사항
- 2026-10-15 저장소는 퍼블릭이 될 수 있다 → 앱 코드는 참고 자료를 보고 직접 작성. 참고 자료(`_doc/`)와 비공개 스타일(`apps/*/src/styles/private/`)은 git 제외. 한 번이라도 커밋하면 기록에 남으므로 처음부터 넣지 않는다. 커밋되는 글에는 참고 자료의 출처를 짐작할 표현을 쓰지 않는다
- 2026-10-15 CSS는 두 벌: 비공개 스타일(로컬 확인용, 제외)과 공개 스타일(직접 작성, 커밋). 클래스 이름을 같게 해서 화면 코드는 하나로. `.env.local`의 `VITE_STYLE=private`으로 전환, `private/`이 없으면 `public/`
- 2026-10-15 참고 자료의 10~13단계(MSW 문서화, 리허설, 마무리)는 보류: 저장소에서는 `apps/`에 직접 작성하기로 함. MSW 요구사항은 앱 작업에 그대로 쓴다
- 2026-10-15 앱 구조는 도구 없는 모노레포 `apps/{front,admin,mobile}`: 앱마다 lockfile·매니저가 달라(npm/pnpm) workspaces 안 씀
- 2026-10-15 앱의 `.env`, `.env.dev/stg/prd`는 더미 값으로 커밋: clone 후 바로 실행되게. 실제 값은 `.env.local`에만
- 2026-10-15 편집 후 lint 훅은 고친 파일 하나만 검사, eslint 없으면 막지 않고 알림만: 전체 lint는 느리고, 설치 전 단계에서 편집마다 막지 않도록
