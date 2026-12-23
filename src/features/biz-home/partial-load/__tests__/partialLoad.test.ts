import { describe, expect, it } from 'vitest';
import { dataOf, firstFailure } from '../partialLoad';

import type { ApiResponse } from '@/types';

type Settled = PromiseSettledResult<ApiResponse | undefined>;

const ok = (data: unknown): Settled => ({ status: 'fulfilled', value: { code: '0000', data } });
// 실패 응답에 msg 대신 message가 와도 그대로 돌려주는지 본다
const fail = (code: string, message: string): Settled => ({ status: 'fulfilled', value: { code, message } as ApiResponse });
const reject = (data: unknown): Settled => ({ status: 'rejected', reason: { response: { data } } });

describe('부분 실패 처리', () => {
  it('성공 코드면 data, 실패 코드·거절·빈 응답이면 null', () => {
    expect(dataOf(ok({ a: 1 }))).toEqual({ a: 1 });
    expect(dataOf(fail('9999', '실패'))).toBeNull();
    expect(dataOf(reject({ code: '5000' }))).toBeNull();
    expect(dataOf({ status: 'fulfilled', value: undefined })).toBeNull();
  });

  it('모두 성공하면 실패 없음', () => {
    expect(firstFailure([ok(1), ok(2)])).toBeNull();
  });

  it('실패가 여럿이면 첫 번째 것만 돌려준다 (실패 코드는 응답 그대로, 거절은 응답 본문)', () => {
    expect(firstFailure([ok(1), fail('9999', '첫 실패'), reject({ code: '5000' })])).toEqual({ code: '9999', message: '첫 실패' });
    expect(firstFailure([ok(1), reject({ code: '5000' })])).toEqual({ code: '5000' });
  });

  it('응답 본문이 없는 거절(네트워크 오류)은 null 본문', () => {
    expect(firstFailure([{ status: 'rejected', reason: new Error('network') }])).toBeNull();
  });
});
