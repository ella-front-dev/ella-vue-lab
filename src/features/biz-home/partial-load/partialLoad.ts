/*
 * 여러 API를 Promise.allSettled로 함께 부를 때, 한 영역이 실패해도 나머지는 그리기 위한 도우미
 * 응답 형식: 성공이면 { code: '0000', data }
 */

import type { AxiosError } from 'axios';
import type { ApiResponse } from '@/types';

type Settled<T> = PromiseSettledResult<ApiResponse<T> | undefined>;

// 결과가 성공이면 data, 아니면 null
export const dataOf = <T>(settled: Settled<T>): T | null => (settled.status === 'fulfilled' && settled.value?.code === '0000' ? (settled.value.data as T) : null);

// 실패한 첫 번째 결과의 응답 본문 (없으면 null). 알림을 한 번만 띄우는 데 쓴다
export const firstFailure = (results: Settled<unknown>[]): ApiResponse | null | undefined => {
  const failed = results.find(result => !dataOf(result));
  if (!failed) return null;
  return failed.status === 'fulfilled' ? failed.value : ((failed.reason as AxiosError<ApiResponse> | undefined)?.response?.data ?? null);
};
