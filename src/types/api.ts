import type { AxiosError } from 'axios';

// API 응답 공통 형식. 성공은 code '0000'
export interface ApiResponse<T = unknown> {
  code: string;
  msg?: string;
  data?: T;
}

// 요청이 실패해 catch로 온 오류 (응답이 있으면 본문은 ApiResponse)
export type ApiError = AxiosError<ApiResponse>;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

// 목록 응답
export interface ListData<T> {
  list: T[];
}
