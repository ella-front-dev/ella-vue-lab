import { describe, expect, it } from 'vitest';
import type { Resume } from '@/types';
import { formatCareer, maskName, pickTalents } from '../talent';
import { fixedRandom, makeJob } from '@/features/biz-home/shared/__tests__/fixtures';

const SEOUL = { big: '서울', mid: '강남구' };
const company = { area: SEOUL };

const makeResume = (i: number, overrides: Partial<Resume> = {}): Resume => ({
  id: `r${i}`,
  name: '홍길동',
  gender: 'M',
  age: 47,
  isPublic: true,
  areas: [SEOUL],
  jobs: [{ mid: '개발' }],
  careerMonths: 0,
  title: '성실합니다',
  ...overrides,
});

describe('인재 리스트', () => {
  it('T1 맞는 이력서 80명 → 앞의 50명 안에서만', () => {
    const resumes = Array.from({ length: 80 }, (_, i) => makeResume(i));
    const result = pickTalents(resumes, company, makeJob(), new Set(), Math.random, 100);
    expect(result).toHaveLength(50);
    const first50 = new Set(resumes.slice(0, 50).map(r => r.id));
    expect(result.every(t => first50.has(t.id))).toBe(true);
  });

  it('T2 우리 회사에 지원한 인재는 제외', () => {
    const resumes = [makeResume(1), makeResume(2)];
    const result = pickTalents(resumes, company, makeJob(), new Set(['r1']), fixedRandom(0));
    expect(result.map(t => t.id)).toEqual(['r2']);
  });

  it('T3 비공개 이력서는 제외', () => {
    const result = pickTalents([makeResume(1, { isPublic: false })], company, makeJob(), new Set(), fixedRandom(0));
    expect(result).toEqual([]);
  });

  it('T4 이름 홍길동 → 홍OO', () => {
    expect(maskName('홍길동')).toBe('홍OO');
  });

  it.each([
    [null, '신입'],
    [0, '신입'],
    [210, '경력 17년 6개월'],
    [48, '경력 4년'],
    [6, '경력 6개월'],
  ])('T5 경력 %s개월 → %s', (months, expected) => {
    expect(formatCareer(months)).toBe(expected);
  });

  it('공고가 있으면 공고의 업직종·지역, 없으면 회사 지역으로 고른다', () => {
    const busan = { big: '부산', mid: '해운대구' };
    const resumes = [
      makeResume(1, { jobs: [{ mid: '디자인' }] }),
      makeResume(2, { areas: [busan] }),
      makeResume(3),
    ];
    expect(pickTalents(resumes, company, makeJob(), new Set(), fixedRandom(0), 10).map(t => t.id)).toEqual(['r3']);
    expect(pickTalents(resumes, company, null, new Set(), fixedRandom(0), 10).map(t => t.id).sort()).toEqual(['r1', 'r3']);
  });

  it('표시 가공: (남, 47세), 희망 근무지·업직종은 선택 순서대로', () => {
    const resume = makeResume(1, {
      areas: [SEOUL, { big: '전국', mid: '전국' }],
      jobs: [{ mid: '개발' }, { mid: '기획' }],
      careerMonths: 54,
    });
    expect(pickTalents([resume], company, null, new Set(), fixedRandom(0))[0]).toEqual({
      id: 'r1',
      name: '홍OO',
      sexAge: '(남, 47세)',
      title: '성실합니다',
      area: '서울 강남구, 전국',
      career: '경력 4년 6개월',
      jobs: '개발, 기획',
    });
  });
});
