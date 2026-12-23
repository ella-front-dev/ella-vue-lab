export type MemberType = 'PERSON' | 'COMPANY';

export interface User {
  userId: string;
  userName: string;
  memberType: MemberType;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

// 로그인·간편 로그인 응답
export interface LoginData extends Tokens {
  user: User;
}

// 시스템 상태(점검 여부)
export interface SystemStatus {
  maintenance: boolean;
  message: string;
}
