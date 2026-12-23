// 인재 리스트 (명세 §8)
import { TALENT, TEXT_LIMIT } from '@/features/biz-home/shared/config';
import { truncate } from '@/features/biz-home/shared/text';
import type { Area, Job, Resume } from '@/types';

// 이력서(Resume) 타입은 src/types에 있다
export type { Resume };

export interface TalentModel {
  id: string;
  name: string;
  sexAge: string;
  title: string;
  area: string;
  career: string;
  jobs: string;
}

const GENDER: Record<string, string> = { M: '남', F: '여' };

// '홍길동' → '홍OO'
export const maskName = (name: string | null | undefined): string => {
  const first = Array.from(`${name ?? ''}`.trim())[0];
  return first ? `${first}${TALENT.maskText}` : '';
};

// null·0 → '신입', 54 → '경력 4년 6개월', 48 → '경력 4년'
export const formatCareer = (months: number | null | undefined): string => {
  if (!months) return '신입';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [years && `${years}년`, rest && `${rest}개월`].filter(Boolean);
  return `경력 ${parts.join(' ')}`;
};

// 대지역·중지역이 모두 같아야 같은 지역 (전국은 { big: '전국', mid: '전국' })
const sameArea = (a: Area, b: Area) => a.big === b.big && a.mid === b.mid;
const areaText = (area: Area) => (area.big === area.mid ? area.big : `${area.big} ${area.mid}`);

// 기준 지역(필수)과 업직종(공고가 있을 때만)이 맞는 이력서인지
const matches = (resume: Resume, area: Area, jobMid: string | null) =>
  resume.areas.some(a => sameArea(a, area)) && (!jobMid || resume.jobs.some(j => j.mid === jobMid));

const shuffle = <T>(list: T[], random: () => number): T[] => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const toModel = (resume: Resume): TalentModel => ({
  id: resume.id,
  name: truncate(maskName(resume.name), TEXT_LIMIT.talentName),
  sexAge: `(${GENDER[resume.gender] ?? ''}, ${resume.age}세)`,
  title: resume.title,
  area: resume.areas.map(areaText).join(', '),
  career: formatCareer(resume.careerMonths),
  jobs: resume.jobs.map(j => j.mid).join(', '),
});

/**
 * 가장 최근 등록 공고의 업직종·지역으로, 공고가 없으면 회사 주소 지역으로 고른다
 * 공개 이력서만, 우리 회사에 지원했거나 열람한 인재는 뺀다
 * 맞는 인재 중 앞에서부터 최대 50명을 섞어서 count명을 돌려준다
 * @param excludeIds 지원했거나 열람한 인재
 */
export const pickTalents = (
  resumes: Resume[],
  company: { area?: Area } | null | undefined,
  latestJob: Job | null | undefined,
  excludeIds: Set<string>,
  random: () => number,
  count: number = TALENT.displayCount,
): TalentModel[] => {
  const area = latestJob?.area ?? company?.area;
  if (!area) return [];
  const jobMid = latestJob?.categoryName ?? null;
  const candidates = resumes
    .filter(r => r.isPublic && !excludeIds.has(r.id) && matches(r, area, jobMid))
    .slice(0, TALENT.maxCandidates);
  return shuffle(candidates, random).slice(0, count).map(toModel);
};
