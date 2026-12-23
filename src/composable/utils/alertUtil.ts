import useAlertStore, { type AlertParams } from '@/stores/useAlertStore';
import type { ApiResponse } from '@/types';

/**
 * 알림·확인 창을 연다. 닫힐 때 확인이면 true, 취소면 false로 끝나는 Promise를 돌려준다
 * @example
 *   await showAlert({ contents: ['저장되었어요.'] });
 *   if (await showAlert({ type: 'confirm', contents: ['삭제할까요?'], confirmText: '삭제' })) { ... }
 */
export const showAlert = (params: AlertParams): Promise<boolean> => useAlertStore().open(params);

// API 결과가 실패일 때 서버 메시지를 보여준다
export const showFail = (result: Pick<ApiResponse, 'msg'> | null | undefined, fallback: string = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.') =>
  showAlert({ contents: [result?.msg || fallback] });
