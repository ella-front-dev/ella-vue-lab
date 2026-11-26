# front 기반 기능 안내

화면을 만들 때 **이미 있는 공통 장치**와 **새로 만들 때의 순서**를 모은 문서다. 기능마다 같은 틀로 쓴다: 무엇을 막나 → 어디에 있나 → 동작 규칙 → 새로 만들 때 → 한계.
경로는 모두 `apps/front/` 기준이다.

| 장치 | 막는 문제 | 위치 |
|---|---|---|
| [ds 경계 린트](#1-ds-경계-린트) | 공통 컴포넌트가 프로젝트 코드에 얽혀 나중에 옮길 수 없게 되는 것 | `.eslintrc.cjs` |
| [API 재시도](#2-api-재시도) | 일시적인 서버·네트워크 오류가 바로 실패로 보이는 것 | `src/api/retry.js` |
| [전역 에러 보고](#3-전역-에러-보고) | 잡히지 않은 에러가 빈 화면만 남기고 기록되지 않는 것 | `src/composable/utils/errorReporter.js` |
| [청크 로드 복구](#4-청크-로드-복구) | 새 배포 뒤 화면 이동이 멈추는 것 | `src/composable/utils/chunkRecovery.js` |

## 강제와 지침
어느 규칙이 기계로 지켜지고 어느 것이 사람(에이전트)에게 맡겨졌는지 구분한다. 지침은 어길 수 있다.

| 규칙 | 수단 | 구분 |
|---|---|---|
| `ds/` 안에서 `@/`·Vuetify·pinia·vue-router·axios·`ds/` 밖을 import 금지 | lint (`no-restricted-imports`) | 강제 |
| `ds/` 밖에서는 `@ds`(index.js)로만 가져오기 | lint | 강제 |
| `ds/`의 색·글자·간격 값은 `--ds-*` 토큰으로만, 클래스는 `ds-` 접두사, 도메인 용어 금지(서비스 업무 용어인 공고·기업·지원 같은 이름을 쓰지 않고 `Button`·`Card`처럼 일반 UI 용어만) | 이 문서 | 지침 |
| 모든 API 호출은 `useAxios.call()`을 거친다 (그래야 재시도·재발급이 적용됨) | 이 문서 | 지침 |
| 잡히지 않은 에러는 전역 보고가 받는다 | 플러그인 등록(`main.js`) | 구조상 적용 (규칙을 막는 장치는 아님) |

## 1. ds 경계 린트
- **무엇을 막나**: `src/ds/`는 나중에 별도 패키지로 통째로 옮길 폴더다. 프로젝트 코드를 import하면 옮길 때 끊어야 할 연결이 생긴다.
- **어디에 있나**: 규칙은 `.eslintrc.cjs`의 `overrides`. `@ds` 별칭은 `vite.config.js`·`jsconfig.json`, 진입점은 `src/ds/index.js`.
- **동작**: `ds/` 안쪽에서 금지된 import를 하면 lint 오류가 난다. 오류 문구가 "ds는 ds 밖을 import하지 않습니다"면 import 경로를 `ds/` 안쪽으로 바꾼다. 밖에서 `@ds/components/...`를 직접 부르면 "`@ds`로 가져오세요"가 나온다.

**새 공통 컴포넌트를 만들 때** (예: `DsBadge`)
1. `src/ds/components/DsBadge.vue`를 만든다. 클래스는 `ds-badge`처럼 `ds-` 접두사, 값은 `var(--ds-...)`만 쓴다. 새 색·간격이 필요하면 컴포넌트가 아니라 `src/ds/style.css`의 토큰에 먼저 추가한다
2. `src/ds/index.js`에 `export { default as DsBadge } from './components/DsBadge.vue';`를 추가한다
3. `src/ds/__tests__/DsBadge.test.js`를 만든다 (파일 맨 위 `// @vitest-environment jsdom`)
4. 화면에서는 `import { DsBadge } from '@ds';`로 쓴다
5. `npm run lint && npm run test`

- **한계**: 토큰 사용·접두사·도메인 용어 금지는 린트로 못 잡는다(CSS 검사 도구가 필요해 의존성이 늘어난다). 지침으로 남겼다.

## 2. API 재시도
- **무엇을 막나**: 서버의 일시적 오류(502·503·504), 요청 과다(429), 네트워크 끊김이 재시도 없이 바로 실패하는 것.
- **어디에 있나**: 로직은 `src/api/retry.js`, 연결은 `src/api/useAxios.js`의 응답 인터셉터(401이 아니면 `retryRequest`). 테스트는 `src/api/__tests__/retry.test.js`.

| 규칙 | 값 |
|---|---|
| 대상 | **GET만**. POST·PUT·DELETE는 같은 요청이 두 번 실행될 수 있어 재시도하지 않는다 |
| 조건 | 네트워크 오류, 응답 429·502·503·504. 타임아웃은 이미 오래 기다렸으므로 제외 |
| 횟수·대기 | 최대 2회, 0.5초에서 시작해 두 배로 늘리는 백오프 + ±30% jitter |
| `Retry-After` | 있으면 그 값(최소 250ms). 10초를 넘으면 재시도하지 않는다 |
| 취소 | `AbortSignal`이 취소되면 즉시 멈추고 취소 오류를 던진다 |
| 401 | 기존 토큰 재발급 흐름이 처리한다. 재시도와 섞지 않는다 |

**새 API를 만들 때**: `useAxios.call({ url, method: 'GET', params })`만 쓰면 자동 적용된다. 값을 바꾸려면 `retry.js`의 `RETRY`를, 재시도할 상태를 늘리려면 `RETRY.statuses`를 고치고 `retry.test.js`의 해당 경우를 같이 갱신한다.

- **한계**: 재시도마다 axios timeout(30초)이 따로 적용돼 최악에는 약 90초 걸린다. 서버가 `Retry-After`를 주는지는 서버가 생겨야 알 수 있다. 값(2회, 0.5초)은 근거 자료 없이 정한 것이라 서버가 생기면 다시 본다.

## 3. 전역 에러 보고
- **무엇을 막나**: 컴포넌트 렌더 예외, 스크립트 오류, 처리 안 된 Promise 거절이 사용자에게는 빈 화면, 개발자에게는 무기록이 되는 것.
- **어디에 있나**: 보고 로직 `src/composable/utils/errorReporter.js`, 연결 `src/plugins/errorHandler.js`(`main.js`에서 등록). 테스트는 `src/composable/utils/__tests__/errorReporter.test.js`.

**에러 메시지는 누가 정하나**: 합치는 것은 "받는 방식"이지 "메시지"가 아니다.

| 종류 | 예 | 메시지 | 처리 |
|---|---|---|---|
| 서버가 알려 준 실패 | 로그인 실패, 권한 없음 | 서버의 `msg` | 호출한 쪽에서 `showFail(result, fallback)` |
| 호출한 쪽이 아는 실패 | 목록 불러오기 실패 | 그 페이지의 문구 | 호출한 쪽의 `try/catch` |
| 예상 못 한 에러 | 코드 버그, 렌더 중 예외 | 전역 공통 문구 하나 | **이 장치가 받는다** |

처리한 에러(위 두 줄)는 여기로 오지 않는다. 우선순위는 서버 `msg` → 페이지 `fallback`이다.

| 규칙 | 값 |
|---|---|
| 무시 | 취소된 요청, `ResizeObserver` 오류, 내용을 알 수 없는 `Script error.` |
| 중복 제거 | 같은 에러는 10초에 한 번만 |
| 개수 제한 | 1분에 10건까지, 넘으면 버리고 개수만 센다(`getStats()`) |
| 민감 값 | 토큰·쿼리·해시·`Basic` 인증·JSON 토큰의 값을 `***`로 가린다. 경로는 쿼리를 뺀다 |
| 사용자 안내 | 세션당 한 번. 열려 있는 알림 창이 있으면 덮어쓰지 않는다. 개발 모드는 안내 없이 콘솔만 |

**보고 대상을 서버로 바꿀 때**: 서버가 생기면 `src/plugins/errorHandler.js`의 `install` 안에서 `setSink(report => { ... })`를 한 번 호출해 교체한다(지금은 어디서도 호출하지 않아 기본값인 `console.error`가 쓰인다). `report`는 `{ message, stack, source, path, at }`다.

- **한계**: 실제 브라우저에서 에러를 일으켜 안내 창이 뜨는지는 확인하지 못했다. 에러를 분류해 문구를 고르는 층은 두지 않았다(오류 종류가 적고 서버 응답 형식이 확정 전).

## 4. 청크 로드 복구
- **무엇을 막나**: 새 버전을 배포하면 화면 파일의 해시 이름이 바뀌어 옛 파일이 사라진다. 열어 둔 화면에서 다른 화면으로 이동하면 옛 파일을 요청해 이동이 멈춘다. 네트워크가 잠깐 끊겨도 같은 오류가 난다.
- **어디에 있나**: 판별·복구 로직 `src/composable/utils/chunkRecovery.js`, 연결 `src/plugins/chunkRecovery.js`(`router.onError`와 `vite:preloadError`). 테스트는 `src/composable/utils/__tests__/chunkRecovery.test.js`.

```
화면 이동 중 파일 로드 실패
  ├─ 청크 로드 오류가 아니면 → 건드리지 않음 (전역 에러 보고가 받음)
  ├─ 이동 중이 아니거나, 이동 주소가 같은 출처 경로가 아니면 → 안내만
  ├─ 30초 안에 이미 새로고침했거나 저장소를 쓸 수 없으면 → 안내만 (무한 새로고침 방지)
  └─ 그 외 → 이동하려던 주소로 한 번 새로고침
```

**값을 바꿀 때**: 간격은 `chunkRecovery.js`의 `RELOAD_GAP_MS`(30초), 안내 문구는 `plugins/chunkRecovery.js`의 `defaultNotify`.

**직접 확인하는 방법(아직 실행해 보지 못한 절차)**: `npm run build` → `npx vite preview`로 메인(`/`)을 연다 → `dist/assets/`에서 `LoginPage-*.js`를 지운다 → 메인에서 로그인 화면으로 이동한다. 한 번 새로고침되고, 30초 안에 같은 일을 반복하면 안내만 떠야 한다.

- **한계**: 위 절차를 실제 브라우저로 실행해 보지 못했다. 새 버전 감지 폴링과 서비스 워커 캐시 전략은 서버·배포 구조가 필요하거나 복잡해서 하지 않았다.
