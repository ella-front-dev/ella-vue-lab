// 여러 영역이 같이 쓰는 판단: 진행 중 공고, 사용 중 이용권
import type { Job, Pass } from '@/types';
import { isTodayBetween } from './text';

// 공고(Job)·이용권(Pass) 타입은 src/types에 있다. 기존 import 경로도 쓸 수 있게 다시 내보낸다
export type { Job, Pass };

// ⚠️ "진행 중" 정의 미정. 가정: 상태가 진행 중이고 오늘이 게재 기간 안
// 기간 날짜가 없거나 잘못되면 진행 중·사용 중이 아닌 것으로 본다
export const isIngJob = (job: Job, now: Date): boolean => job.status === 'OPEN' && isTodayBetween(job.startDate, job.closeDate, now);

// 사용 중 이용권: 사용 기간 안 + 남은 건수 1건 이상
export const isPassInUse = (pass: Pass, now: Date): boolean =>
  pass.status === 'IN_USE' && pass.remain >= 1 && isTodayBetween(pass.startDate, pass.endDate, now);
