# 코치마크
- 무엇: 처음 로그인한 뒤부터 첫 공고 등록 후 1주일까지 사용 안내를 덮어 보여 준다. "다시 보지 않기"는 쿠키, 그냥 닫기는 이번 세션만(sessionStorage)
- 왜: 보여 줄지 판단(`shouldShowCoachmark`)과 저장(쿠키·sessionStorage)을 나눠, 판단은 날짜만으로 검사한다
- 검증: `__tests__/coachmark.test.ts`(기간 경계, 쿠키 만료일)
- 화면: 조건이 맞을 때 `/samples/biz/home` 위에 뜬다
