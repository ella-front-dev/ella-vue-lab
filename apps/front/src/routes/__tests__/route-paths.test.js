import { describe, expect, it } from 'vitest';
import Path from '@/paths/routingPath.js';
import { routeAuth } from '../route-auth.js';
import { routeJob } from '../route-job.js';
import { routeBiz } from '../route-biz.js';
import { experiments, findExperiment } from '@/lab/experiments.js';

describe('연습장 주소', () => {
  it('채용 공고 샘플은 /samples/jobs, 기업 홈 샘플은 /samples/biz 아래에 있다', () => {
    const jobs = [Path.main, ...[...routeAuth, ...routeJob].map(r => r.path)];
    jobs.forEach(p => expect(p.startsWith('/samples/jobs')).toBe(true));
    routeBiz.forEach(r => expect(r.path.startsWith('/samples/biz')).toBe(true));
  });

  it('로그인이 필요한 샘플 화면은 옮긴 뒤에도 가드 meta를 유지한다', () => {
    expect(routeJob.find(r => r.path === Path.job.regist).meta.requiresAuth).toBe(true);
  });

  it('실험 slug는 겹치지 않고 상세 주소로 찾을 수 있다', () => {
    const slugs = experiments.map(e => e.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    slugs.forEach(s => expect(Path.lab.detail(s)).toBe(`/lab/${s}`));
    expect(findExperiment(slugs[0])).toBe(experiments[0]);
    expect(findExperiment('none')).toBeNull();
  });
});
