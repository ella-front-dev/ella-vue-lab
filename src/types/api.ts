// API 응답 공통 형식. 성공은 code '0000'
export interface ApiResponse<T = unknown> {
  code: string;
  msg?: string;
  data?: T;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

// 목록 응답
export interface ListData<T> {
  list: T[];
}
