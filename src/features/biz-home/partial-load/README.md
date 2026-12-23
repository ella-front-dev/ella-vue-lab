# 부분 실패 처리
- 무엇: 기업 홈은 API 6개를 `Promise.allSettled`로 함께 부른다. 한 영역이 실패해도 나머지는 그리고, 알림은 첫 실패 하나만 띄운다
- 왜: 공지 하나가 실패했다고 홈 전체가 비면 안 된다. 회사 정보와 공고처럼 꼭 필요한 것만 없을 때 홈을 비운다(`pages/biz/BizHome.vue`)
- 검증: `__tests__/partialLoad.test.js`(성공·실패 코드·거절·네트워크 오류). 화면에서는 MSW 시나리오로 실패를 만들어 확인
- 화면: `/samples/biz/home` 전체
