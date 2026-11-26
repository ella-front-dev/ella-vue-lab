# front (PC 웹)

채용 공고 목록·상세·등록·수정·삭제와 로그인 화면. 백엔드 없이 MSW로 API를 흉내 낸다.

```bash
npm ci
npm run dev    # http://localhost:8080
```

테스트 계정(비밀번호 `test1234`): `user01` 개인 회원, `biz01`·`biz02` 기업 회원(공고 등록 가능, 수정·삭제는 자기 공고만). 자세한 내용은 [CLAUDE.md](CLAUDE.md).

공통 기반 기능(공통 컴포넌트 경계, API 재시도, 에러 보고, 청크 로드 복구)과 새로 만들 때의 순서는 [docs/foundation.md](../../docs/foundation.md).
