/*
 * V-C 프로모션 배너 공통화와 종류별 렌더링 (연습장 데모용 순수 로직)
 * 배너 한 종류 = 정의 표의 한 줄 { key, label, eligible, build }. 종류를 늘리거나 바꿀 때는 표만 고친다
 * 두 가지 고르는 방식을 비교한다
 *  - 원본: 서버가 보여 줄 종류(case) 목록을 준다. 인증 상태 배너를 맨 앞에 두고, 받은 순서대로 종류별 한 장씩, 2장 이상이면 롤링
 *  - 현재: 화면이 조건으로 대상 종류를 고른다. 인증 상태 배너가 대상이면 그것, 아니면 대상 중 하나를 무작위(random 주입)
 * 문구는 문자열 또는 [ '일반', { em: '강조' } ] 조각 배열. 줄바꿈은 \n
 */

// 문구 조각: 일반 글자 또는 강조({ em })
export type TextPart = string | { em: string };
export type BannerText = string | TextPart[];

export interface DemoBannerContext {
  companyName?: string;
  cert?: { status?: string; reason?: string };
  conds?: Record<string, boolean>;
  promo?: { name?: string; desc?: string };
}

export interface DemoBanner {
  key: string;
  tag: string;
  status?: string;
  eyebrow?: TextPart[];
  title: BannerText;
  desc?: string;
  descFull?: string;
  button?: { label: string; disabled?: boolean };
}

export interface DemoBannerDef {
  key: string;
  label: string;
  eligible: (ctx: DemoBannerContext) => boolean;
  build: (ctx: DemoBannerContext) => DemoBanner;
}

export const LIMIT = { company: 12, promoName: 20, promoDesc: 30, reason: 30 };
export const EMPTY_TEXT = '등록된 배너가 없습니다';

export const truncate = (text: string | null | undefined, max: number): string => {
  const chars = Array.from(`${text ?? ''}`);
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : chars.join('');
};

// 무작위 하나. random은 0 이상 1 미만을 돌려주는 함수 (테스트에서 고정값을 넣는다)
export const pickOne = <T>(list: readonly T[], random: () => number): T => list[Math.min(list.length - 1, Math.floor(random() * list.length))];

// 인증 상태: NOT_TARGET(대상 아님)이거나 값이 없으면 배너 없음
export const CERT_STATUS: Record<string, string> = {
  REQUESTED: '등록 전',
  PENDING: '확인 대기',
  REJECTED: '거절',
  APPROVED: '완료',
  CANCELED: '취소',
  NOT_TARGET: '대상 아님',
};

const CERT_TEXT: Record<string, { title: BannerText; desc?: string }> = {
  REQUESTED: { title: ['업종에 따라\n', { em: '인증' }, '이 필요해요'], desc: '인증 서류를 등록해 주세요.' },
  PENDING: { title: '인증 서류를 확인하고 있어요', desc: '확인이 끝나면 알려 드릴게요.' },
  REJECTED: { title: ['인증이 ', { em: '거절' }, '되었어요'] },
  APPROVED: { title: '인증이 완료되었어요', desc: '신고 사항이 바뀌면 다시 인증해 주세요.' },
  CANCELED: { title: ['인증이 ', { em: '취소' }, '되었어요'] },
};

/**
 * 인증 상태 배너. 상태마다 문구·버튼이 다르다
 * - 확인 대기: 버튼 비활성 (기다리는 동안 다시 등록하지 못하게)
 * - 거절·취소: 설명 자리에 사유. 길면 자르고, 잘렸을 때만 descFull(말풍선용 전체 사유)을 준다
 * - 완료: 버튼 없음
 */
export const buildCertBanner = (status: string | undefined, reason?: string): DemoBanner | null => {
  const text = CERT_TEXT[status as string];
  if (!text) return null;
  const withReason = status === 'REJECTED' || status === 'CANCELED';
  const fullReason = withReason ? `${reason ?? ''}` : '';
  const desc = withReason ? truncate(fullReason, LIMIT.reason) : text.desc;
  const descFull = withReason && Array.from(fullReason).length > LIMIT.reason ? fullReason : undefined;
  return {
    key: 'cert',
    tag: '인증 상태',
    status,
    title: text.title,
    desc,
    descFull,
    button: status === 'APPROVED' ? undefined : { label: '인증 서류 등록', disabled: status === 'PENDING' },
  };
};

const company = (ctx: DemoBannerContext): TextPart[] => [{ em: truncate(ctx.companyName, LIMIT.company) }, ' 님,'];
const onlyIf = (key: string) => (ctx: DemoBannerContext) => Boolean(ctx.conds?.[key]);

/**
 * 정의 표. 앞에 있을수록 우선(인증 상태가 맨 앞)
 * ctx: { companyName, cert: { status, reason }, conds: { [key]: boolean }, promo: { name, desc } }
 */
export const BANNER_DEFS: DemoBannerDef[] = [
  {
    key: 'cert',
    label: '인증 상태',
    // eligible에서 상태 문구가 있는지 확인했으므로 build는 null이 아니다
    eligible: ctx => Boolean(CERT_TEXT[ctx.cert?.status as string]),
    build: ctx => buildCertBanner(ctx.cert!.status, ctx.cert!.reason) as DemoBanner,
  },
  {
    key: 'payment',
    label: '결제 대기',
    eligible: onlyIf('payment'),
    build: ctx => ({ key: 'payment', tag: '결제 대기', eyebrow: company(ctx), title: '아직 결제 전인 이용권이 있어요', desc: '기한 안에 결제해 주세요.', button: { label: '자세히 보기' } }),
  },
  {
    key: 'promotion',
    label: '프로모션',
    eligible: onlyIf('promotion'),
    build: ctx => ({
      key: 'promotion',
      tag: '프로모션',
      eyebrow: [{ em: truncate(ctx.promo?.name, LIMIT.promoName) }],
      title: truncate(ctx.promo?.desc, LIMIT.promoDesc),
      button: { label: '상품 안내' },
    }),
  },
  {
    key: 'postAgain',
    label: '공고 재등록',
    eligible: onlyIf('postAgain'),
    build: ctx => ({ key: 'postAgain', tag: '공고 등록', eyebrow: company(ctx), title: '지금 공고를 등록하고\n인재를 만나 보세요', button: { label: '공고 등록' } }),
  },
  {
    key: 'coupon',
    label: '쿠폰',
    eligible: onlyIf('coupon'),
    build: ctx => ({ key: 'coupon', tag: '쿠폰', eyebrow: company(ctx), title: '쓸 수 있는 쿠폰이 남았어요', button: { label: '쿠폰 확인' } }),
  },
  {
    key: 'passExpiring',
    label: '이용권 만료 임박',
    eligible: onlyIf('passExpiring'),
    build: ctx => ({ key: 'passExpiring', tag: '이용권', eyebrow: company(ctx), title: ['이용권 만료 ', { em: '' }], desc: '남은 횟수 2건', button: { label: '확인하기' } }),
  },
  {
    key: 'newApplicant',
    label: '미확인 지원자',
    eligible: onlyIf('newApplicant'),
    build: ctx => ({ key: 'newApplicant', tag: '지원자', eyebrow: company(ctx), title: '아직 확인하지 않은 지원자가 있어요', button: { label: '확인하기' } }),
  },
];

const defOf = (key: string) => BANNER_DEFS.find(d => d.key === key);

/** 조건이 맞는 종류 (표 순서) */
export const listEligible = (ctx: DemoBannerContext): string[] => BANNER_DEFS.filter(d => d.eligible(ctx)).map(d => d.key);

/**
 * 원본 방식: 서버가 준 종류 목록(serverCases)을 받은 순서대로 그린다. 인증 상태는 서버 목록과 따로 보고 맨 앞
 * 같은 종류가 여러 번 와도 한 장만. 표에 없는 종류는 버린다
 * @returns 배너 목록 (2장 이상이면 롤링)
 */
export const buildOriginal = (ctx: DemoBannerContext, serverCases: string[] = []): DemoBanner[] => {
  const result: DemoBanner[] = [];
  const cert = defOf('cert')!;
  if (cert.eligible(ctx)) result.push(cert.build(ctx));
  serverCases.forEach(key => {
    const def = key === 'cert' ? null : defOf(key);
    if (def && !result.some(b => b.key === key)) result.push(def.build(ctx));
  });
  return result;
};

/**
 * 현재 방식: 화면이 대상 종류를 고르고 하나만 보여 준다
 * @returns 0장 또는 1장
 */
export const buildCurrent = (ctx: DemoBannerContext, random: () => number): DemoBanner[] => {
  const keys = listEligible(ctx);
  if (!keys.length) return [];
  const key = keys.includes('cert') ? 'cert' : pickOne(keys, random);
  return [defOf(key)!.build(ctx)];
};

/** 몇 장인지에 따라 그리는 방식 */
export const layoutOf = (list: unknown[]): { mode: 'empty' | 'rolling' | 'single'; text?: string } => {
  if (!list.length) return { mode: 'empty', text: EMPTY_TEXT };
  return { mode: list.length >= 2 ? 'rolling' : 'single' };
};

/** 문구를 조각 배열로 맞춘다 */
export const toParts = (text: BannerText | null | undefined): TextPart[] => (Array.isArray(text) ? text : text == null ? [] : [text]);

/**
 * 예전 로그인 전 화면처럼 문구를 문자열 하나로 만들면 강조({ em })가 사라진다 (비교용)
 * 원본에서는 이 방식이라 강조와 글자 수 줄임이 빠졌고, 로그인 후와 같은 정의 표 경로로 합쳤다
 */
export const toPlainString = (text: BannerText | null | undefined): string => toParts(text).map(p => (typeof p === 'string' ? p : p.em ?? '')).join('');

/**
 * 예전 로그인 전 방식: 프로모션만 골라 서버 값을 그대로 이어 붙인다 (줄임·강조 없음)
 */
export const buildGuestLegacy = (ctx: DemoBannerContext): { key: string; text: string }[] => (ctx.conds?.promotion ? [{ key: 'promotion', text: `${ctx.promo?.name ?? ''} ${ctx.promo?.desc ?? ''}` }] : []);
