# ella-vue-lab

Vue 연습장(Vue Lab)입니다. 실무에서 직접 겪은 시행착오를 **문제 → 시도 → 결과**로 기록하고, 그 기록이 나온 화면을 샘플(채용 서비스)로 다시 만들어 확인합니다. 백엔드 없이 MSW로 API를 흉내 내며, UI는 [ella-ds](https://github.com/ella-front-dev/ella-ds)(`@ella-ds/vue`)를 씁니다.

- 스택: Vue 3 + Vite 4 + TypeScript(strict) + Pinia + vue-router + axios, MSW 2, ella-ds 0.2
- 샘플의 코드와 데이터는 직접 작성한 것이며, 회사·서비스의 실제 코드나 데이터는 들어 있지 않습니다.

## 무엇이 있나
| 주소 | 내용 |
|---|---|
| `/` | 실험 목록 (분류 필터). 실험 데이터는 `src/lab/experiments.ts` 한 곳에 있다 |
| `/lab/:slug` | 실험 기록: 문제·시도·결과, 바꾸기 전과 후, 근거(관련 코드·커밋), 확인할 화면 링크 |
| `/samples` | 채용 서비스 샘플: 공고 목록·상세·등록·수정·삭제, 로그인, 로그인 전 기업 화면, 기업 홈 |

연습장 상단에서 테마(ella·teal)와 라이트·다크를 바꿀 수 있습니다.

### 실험 기록
| 실험 | 분류 | 구분 |
|---|---|---|
| 여러 API 병렬 호출과 부분 실패 | API | 직접 겪은 기록 |
| 로그인 후 돌아갈 주소 처리 | 라우팅 | 직접 겪은 기록 |
| 프로모션 배너 공통화와 종류별 렌더링 | 화면 구성 | 직접 겪은 기록 |
| 라우터 가드의 토큰 확인과 재발급 | 인증 | 예시 |
| 백엔드 없이 MSW로 API 흉내 | 목업 | 예시 |
| GET 요청 자동 재시도와 백오프 | 네트워크 | 예시 |

**예시** 배지가 붙은 항목은 겪은 문제가 아니라, 샘플 코드에 들어 있는 방식을 설명한 것입니다.

## 빠른 시작
Node 22 이상(CI 기준), pnpm 11(`package.json`의 `packageManager`)을 씁니다.

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev        # http://localhost:8080 (MSW 켜짐)
```

테스트 계정(MSW 전용): 개인 `user01`, 기업 `biz01`·`biz02`. 비밀번호는 [CLAUDE.md](CLAUDE.md)의 "인증"에 있습니다.
MSW 상태는 브라우저 콘솔에서 바꿉니다: `__mock.scenario(name)`, `__mock.bizCase(name)`, `__mock.expire()`, `__mock.reset()`.

검사는 CI와 같은 순서로 돌립니다.

```bash
pnpm check-types   # vue-tsc --noEmit
pnpm lint
pnpm test
pnpm build
```

## 구조
```
src/
├─ lab/          연습장: 실험 데이터(experiments.ts), 레이아웃, 데모, 테마 전환
├─ pages/        화면 (연습장, 기업 화면, 공고·로그인)
├─ features/     기능 폴더 (biz-home, biz-guest). 기능마다 컴포넌트 + 순수 함수 + 테스트 + README
├─ ds/           ella-ds에 아직 없는 공통 컴포넌트(탭·말풍선·캐러셀 등). 밖을 import하지 않는다
├─ api/          axios 래퍼와 GET 재시도
├─ composable/   API 호출(actions)과 공통 유틸
├─ routes/  paths/  end-point/  stores/  types/
├─ mocks/        MSW 핸들러와 데이터
└─ styles/       화면 스타일
```

- API는 `api/useAxios.ts` → `composable/actions/*` → 화면 순서로 부르고, 응답은 `{ code, msg, data }`입니다.
- 화면 디자인 기준은 [docs/design-rules.md](docs/design-rules.md), 공통 기반 기능(공통 컴포넌트 경계, API 재시도, 에러 보고, 청크 로드 복구)은 [docs/foundation.md](docs/foundation.md)에 있습니다.

## 관련 저장소
- [ella-ds](https://github.com/ella-front-dev/ella-ds): 이 연습장이 쓰는 디자인 시스템
- [ella-react-lab](https://github.com/ella-front-dev/ella-react-lab): 같은 구성의 React 연습장

## Claude Code
이 저장소에는 Claude Code 하네스(규칙, 권한, 훅, 리뷰어)가 들어 있습니다. 원본 템플릿은 [agent-harness-starter](https://github.com/ella-front-dev/agent-harness-starter)입니다.
- 프로젝트 규칙: `CLAUDE.md`, 진행 상황: `progress.md`
- 설치 확인: `node scripts/check-setup.mjs`

## 라이선스
라이선스를 두지 않습니다(All rights reserved). 코드는 열람용으로 공개하며, 복사·수정·재사용은 허락 없이 할 수 없습니다.
