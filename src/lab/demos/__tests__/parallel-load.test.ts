import { describe, expect, it } from 'vitest';
import { failDialogActions, loadAllOrNothing, loadSettled, makeFakeApi, showsEmptyGuide } from '../parallel-load';

const now = () => Promise.resolve();
const calls = (modes: Record<string, string>) => Object.fromEntries(Object.entries(modes).map(([k, m]) => [k, makeFakeApi(k, m, { wait: now })]));

describe('loadAllOrNothing (원본 방식)', () => {
  it('모두 성공하면 데이터를 합친다', async () => {
    const r = await loadAllOrNothing(calls({ company: 'ok', notices: 'slow' }));
    expect(r.failed).toBe(false);
    expect(r.data.company!.name).toBeTruthy();
    expect(r.data.notices!.list.length).toBe(2);
  });

  it('선택 영역 하나만 실패해도 전체 실패이고 성공한 데이터도 버린다', async () => {
    const r = await loadAllOrNothing(calls({ company: 'ok', notices: 'fail' }));
    expect(r).toEqual({ failed: true, data: {}, failedKeys: ['notices'] });
  });

  it('reject가 나면 어느 것이 실패했는지 모른다', async () => {
    const r = await loadAllOrNothing(calls({ company: 'ok', notices: 'throw' }));
    expect(r.failed).toBe(true);
    expect(r.failedKeys).toEqual(['(알 수 없음)']);
  });
});

describe('loadSettled (현재 방식)', () => {
  const required = ['company', 'jobs'];

  it('선택 영역 실패는 그 영역만 비운다', async () => {
    const r = await loadSettled(calls({ company: 'ok', jobs: 'ok', notices: 'throw', talents: 'ok' }), required);
    expect(r.failed).toBe(false);
    expect(r.data.notices).toBeUndefined();
    expect(r.data.talents!.list.length).toBe(2);
    expect(r.missingOptional).toEqual(['notices']);
  });

  it('필수 영역이 실패하면 화면 실패이고 데이터를 쓰지 않는다', async () => {
    const r = await loadSettled(calls({ company: 'ok', jobs: 'fail', notices: 'ok' }), required);
    expect(r.failed).toBe(true);
    expect(r.data).toEqual({});
    expect(r.failedKeys).toEqual(['jobs']);
  });

  it('reject와 실패 응답 모두 실패로 센다', async () => {
    const r = await loadSettled(calls({ company: 'throw', jobs: 'fail' }), required);
    expect(r.failedKeys).toEqual(['company', 'jobs']);
  });
});

describe('showsEmptyGuide ("등록 전" 안내)', () => {
  const empty = { list: [] };

  it('불러온 뒤 실패 없이 0건일 때만 보인다', () => {
    expect(showsEmptyGuide({ loaded: true, failed: false, jobs: empty })).toBe(true);
    expect(showsEmptyGuide({ loaded: false, failed: false, jobs: undefined })).toBe(false);
    expect(showsEmptyGuide({ loaded: true, failed: true, jobs: undefined })).toBe(false);
    expect(showsEmptyGuide({ loaded: true, failed: false, jobs: { list: [1] } })).toBe(false);
  });

  it('완료 확인이 없으면 불러오는 중·실패에도 잘못 보인다 (원본 첫 구현)', () => {
    expect(showsEmptyGuide({ loaded: false, failed: false }, { guard: false })).toBe(true);
    expect(showsEmptyGuide({ loaded: true, failed: true }, { guard: false })).toBe(true);
  });
});

describe('failDialogActions', () => {
  it('첫 구현은 다시 시도뿐, 수정 후에는 빠져나갈 버튼이 있다', () => {
    expect(failDialogActions('retryOnly').map(a => a.key)).toEqual(['retry']);
    expect(failDialogActions('retryOrLeave').map(a => a.key)).toEqual(['retry', 'leave']);
  });
});
