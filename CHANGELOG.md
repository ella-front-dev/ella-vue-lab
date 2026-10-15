# Changelog

변경할 때마다 **무엇을, 왜** 바꿨는지 한 줄씩 남깁니다.
형식: `- 무엇을 바꿨는지: 왜 바꿨는지`

## 2026-10-15
- 편집 후 lint 훅이 가장 가까운 `package.json`(앱)을 찾아 그 앱의 eslint로 고친 파일만 검사: 모노레포 `apps/*`에서는 루트 `package.json`이 없어 검사가 돌지 않았음
- lint 훅이 셸을 거치지 않고 eslint를 인자 배열로 실행: 파일 경로가 셸 명령으로 해석될 수 있었음 (셸 인젝션)
- lint 훅에 `--max-warnings 0`: 프로젝트 lint 기준이 warning 0
- lint 훅이 eslint 없는 앱에서 막지 않고 알림만: 설치 전 단계에서 편집마다 막히지 않게. 전체 lint 스크립트로 대체 실행하던 경로는 삭제(느리고 `--fix`가 섞일 수 있음)
- `.env` 읽기 차단을 `./**/.env`, `./**/.env.*`로 확대: 기존 `./.env`는 루트에만 걸렸음
- `.gitignore`에서 `apps/*/.env`, `.env.dev/stg/prd`를 커밋 허용: 더미 값이고 clone 후 바로 실행되게. 실제 값은 `.env.local`에만
- `.gitignore`에 `_doc/`, `apps/*/src/styles/private/` 추가: 저장소가 퍼블릭이 될 수 있어 비공개 참고 자료·스타일을 커밋하지 않음
- 루트 `CLAUDE.md` 작성(모노레포 구조, 앱별 매니저, 비공개 자료 복사 금지, CSS 두 벌): 템플릿 빈칸이 그대로였음
- reviewer에 비공개 자료 유출 검사, 앱별 범위, 새 파일 확인, lockfile·더미 env 검사 추가: 퍼블릭 저장소에 비공개 자료가 섞이지 않게
- 진행 기록을 `progress.md` 하나로 통합: 참고 자료의 인계 문서와 둘로 나뉘어 있었음
