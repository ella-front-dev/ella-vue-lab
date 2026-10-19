// MSW 계정. 비밀번호는 모두 test1234
// locked: 비밀번호가 맞아도 잠긴 계정으로 응답
export const USERS = [
  { userId: 'user01', password: 'test1234', userName: '개인 회원', memberType: 'PERSON' },
  { userId: 'lock01', password: 'test1234', userName: '잠긴 회원', memberType: 'PERSON', locked: true },
];
