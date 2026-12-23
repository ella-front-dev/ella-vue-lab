# ella-vue-lab

Vue 연습장(Vue Lab). 직접 겪은 시행착오를 실험 기록으로 남기고, 채용 서비스 샘플 화면(공고 목록·상세·등록·수정·삭제, 로그인, 기업 홈)으로 확인한다. 백엔드 없이 MSW로 API를 흉내 낸다. Vue 3 + TypeScript(strict).

## 빠른 시작
ella-ds는 로컬 tarball(`.ds-packs/`, git 제외)로 설치한다. 먼저 ella-ds 저장소에서 `pnpm pack:local ella-vue-lab`으로 만들어 둔다.

```bash
pnpm install --frozen-lockfile
pnpm dev        # http://localhost:8080
```

검사는 CI와 같은 순서로 돌린다.

```bash
pnpm check-types   # vue-tsc --noEmit
pnpm lint
pnpm test
pnpm build
```

도메인·API 응답 타입(공고, 회사, 이력서, 인증, `{ code, msg, data }`)은 `src/types/`에 있다.

테스트 계정과 자세한 내용은 [CLAUDE.md](CLAUDE.md). 공통 기반 기능(공통 컴포넌트 경계, API 재시도, 에러 보고, 청크 로드 복구)과 새로 만들 때의 순서는 [docs/foundation.md](docs/foundation.md).

## Claude Code
이 저장소에는 Claude Code 하네스(규칙, 권한, 훅, 리뷰어)가 들어 있습니다.
- 프로젝트 규칙: `CLAUDE.md`
- 설치 확인: `node scripts/check-setup.mjs`
- 진행 상황: `progress.md`
