// MSW 관리자 계정. 비밀번호는 모두 test1234
// locked: 비밀번호가 맞아도 잠긴 계정으로 응답
export const USERS = [
  { userId: 'admin01', password: 'test1234', userName: '관리자', role: 'ADMIN' },
  { userId: 'lock01', password: 'test1234', userName: '잠긴 관리자', role: 'ADMIN', locked: true },
];
