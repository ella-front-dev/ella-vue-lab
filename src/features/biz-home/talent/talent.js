// 인재 리스트 (명세 §8)
import { TALENT, TEXT_LIMIT } from '@/features/biz-home/shared/config.js';
import { truncate } from '@/features/biz-home/shared/text.js';

/**
 * @typedef {Object} Resume
 * @property {string} id
 * @property {string} name
 * @property {'M'|'F'} gender
 * @property {number} age ⚠️ 만 나이·한국식 미정. 받은 값을 그대로 보여 준다
 * @property {boolean} isPublic
 * @property {{ big: string, mid: string }[]} areas 희망 근무지 (선택 순서)
 * @property {{ mid: string }[]} jobs 희망 업직종 중분류 (선택 순서)
 * @property {number|null} careerMonths 총 경력 개월. null·0이면 신입
 * @property {string} title
 */

/**
 * @typedef {Object} TalentModel
 * @property {string} id
 * @property {string} name
 * @property {string} sexAge
 * @property {string} title
 * @property {string} area
 * @property {string} career
 * @property {string} jobs
 */

const GENDER = { M: '남', F: '여' };

// '홍길동' → '홍OO'
export const maskName = name => {
  const first = Array.from(`${name ?? ''}`.trim())[0];
  return first ? `${first}${TALENT.maskText}` : '';
};

// null·0 → '신입', 54 → '경력 4년 6개월', 48 → '경력 4년'
export const formatCareer = months => {
  if (!months) return '신입';
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [years && `${years}년`, rest && `${rest}개월`].filter(Boolean);
  return `경력 ${parts.join(' ')}`;
};

// 대지역·중지역이 모두 같아야 같은 지역 (전국은 { big: '전국', mid: '전국' })
const sameArea = (a, b) => a.big === b.big && a.mid === b.mid;
const areaText = area => (area.big === area.mid ? area.big : `${area.big} ${area.mid}`);

// 기준 지역(필수)과 업직종(공고가 있을 때만)이 맞는 이력서인지
const matches = (resume, area, jobMid) =>
  resume.areas.some(a => sameArea(a, area)) && (!jobMid || resume.jobs.some(j => j.mid === jobMid));

const shuffle = (list, random) => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const toModel = resume => ({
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
 * @param {Resume[]} resumes
 * @param {{ area: { big: string, mid: string } }} company
 * @param {import('@/features/biz-home/shared/rules.js').Job|null} latestJob
 * @param {Set<string>} excludeIds 지원했거나 열람한 인재
 * @param {() => number} random
 * @param {number} [count]
 * @returns {TalentModel[]}
 */
export const pickTalents = (resumes, company, latestJob, excludeIds, random, count = TALENT.displayCount) => {
  const area = latestJob?.area ?? company?.area;
  if (!area) return [];
  const jobMid = latestJob?.categoryName ?? null;
  const candidates = resumes
    .filter(r => r.isPublic && !excludeIds.has(r.id) && matches(r, area, jobMid))
    .slice(0, TALENT.maxCandidates);
  return shuffle(candidates, random).slice(0, count).map(toModel);
};
