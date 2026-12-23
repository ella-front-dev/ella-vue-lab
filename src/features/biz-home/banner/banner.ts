/*
 * 배너 노출 엔진 (명세 §3)
 * 회원마다 보여 줄 수 있는 배너를 모두 고른 뒤 하나만 보여 준다
 * 배너를 더하거나 바꿀 때는 BANNERS 배열만 고친다 (조건 함수 + 내용 만들기)
 */
import { BANNER, TEXT_LIMIT } from '@/features/biz-home/shared/config';
import { getLicenseBanner } from '@/features/biz-home/company/license';
import { BANNER_MSG } from '@/features/biz-home/shared/messages';
import { isPassInUse } from '@/features/biz-home/shared/rules';
import { TARGET, type Target } from '@/features/biz-home/shared/targets';
import { daysBetween, isBeforeDeadline, isWithinDaysAgo, pickOne, timeOf, truncate } from '@/features/biz-home/shared/text';
import type { Coupon, Job, LicenseInfo, LicenseStatus, Pass, PendingPayment, Promotion } from '@/types';

export interface BannerContext {
  companyName: string;
  license: LicenseInfo | null;
  /** 무통장입금 결제 대기. dueAt이 날짜만 있으면 그날 끝까지 */
  pendingPayments: Pick<PendingPayment, 'registeredAt' | 'dueAt' | 'amount'>[];
  /** 진행 중 프로모션 */
  promotions: Pick<Promotion, 'name' | 'desc' | 'productIds'>[];
  /** 내 공고 전체 (없으면 등록 이력 없음) */
  jobs: Job[];
  coupons: Pick<Coupon, 'name' | 'usable' | 'isFirstPurchase'>[];
  passes: Pass[];
  /** 미열람 지원자 수 */
  unreadApplicants: number;
}

export interface BannerButton {
  label: string;
  disabled?: boolean;
  target: Target;
  newWindow: boolean;
  focus?: string;
}

export interface BannerModel {
  key: string;
  tag: string;
  title: string;
  desc?: string;
  button?: BannerButton;
  /** 영업허가증 배너만 */
  status?: LicenseStatus;
  /** 잘린 사유의 전체 문구 (영업허가증 배너만) */
  descFull?: string;
}

// 배너 하나: 보여 줄 대상인지(eligible) + 내용 만들기(build). build는 eligible일 때만 부른다
export interface BannerDef {
  key: string;
  eligible: (ctx: BannerContext, now: Date) => boolean;
  build: (ctx: BannerContext, now: Date, random: () => number) => BannerModel;
}

const company = (ctx: BannerContext) => truncate(ctx.companyName, TEXT_LIMIT.companyName);
const button = (label: string, target: Target, newWindow = false): BannerButton => ({ label, disabled: false, target, newWindow });

// 입금 기한이 남은 결제 대기 중 가장 최근에 등록한 것
const latestPayment = (ctx: BannerContext, now: Date) =>
  ctx.pendingPayments
    .filter(p => isBeforeDeadline(p.dueAt, now))
    .sort((a, b) => timeOf(b.registeredAt) - timeOf(a.registeredAt))[0];

// 종료일까지 남은 날이 기준 범위 안인 사용 중 이용권
const expiringPasses = (ctx: BannerContext, now: Date, kind: Pass['kind']) => {
  const { min, max } = BANNER.passExpiringDays;
  return ctx.passes.filter(pass => {
    if (pass.kind !== kind || !isPassInUse(pass, now)) return false;
    const daysLeft = daysBetween(now, pass.endDate) as number;
    return daysLeft >= min && daysLeft <= max;
  });
};

const usableCoupons = (ctx: BannerContext) => ctx.coupons.filter(c => c.usable && !c.isFirstPurchase);

const hasRecentIngJob = (ctx: BannerContext, now: Date) =>
  ctx.jobs.some(job => job.status === 'OPEN' && isWithinDaysAgo(job.createdAt, now, BANNER.reRegisterWithinDays));

const passBanner = (key: 'passExpiring' | 'resumePassExpiring', kind: Pass['kind'], target: Target): BannerDef => ({
  key,
  eligible: (ctx, now) => expiringPasses(ctx, now, kind).length > 0,
  build: (ctx, now, random) => {
    const pass = pickOne(expiringPasses(ctx, now, kind), random);
    const text = BANNER_MSG[key];
    return { key, tag: text.tag, title: text.title(company(ctx)), desc: text.desc(pass.name, pass.remain), button: button(text.button, target) };
  },
});

export const BANNERS: BannerDef[] = [
  {
    key: 'license',
    eligible: ctx => getLicenseBanner(ctx.license) !== null,
    build: ctx => getLicenseBanner(ctx.license) as BannerModel,
  },
  {
    key: 'deposit',
    eligible: (ctx, now) => Boolean(latestPayment(ctx, now)),
    build: (ctx, now) => {
      const text = BANNER_MSG.deposit;
      return {
        key: 'deposit',
        tag: text.tag,
        title: text.title(company(ctx)),
        desc: text.desc(latestPayment(ctx, now)!.amount),
        button: button(text.button, TARGET.JOB_MANAGE_WAIT, true),
      };
    },
  },
  {
    key: 'promotion',
    eligible: ctx => ctx.promotions.length > 0,
    build: (ctx, _now, random) => {
      const promotion = pickOne(ctx.promotions, random);
      const text = BANNER_MSG.promotion;
      return {
        key: 'promotion',
        tag: text.tag,
        title: truncate(promotion.name, TEXT_LIMIT.promotionName),
        desc: truncate(promotion.desc, TEXT_LIMIT.promotionDesc),
        // 상품 안내에서 적용 상품 위치로 이동 (여러 개면 맨 위 상품)
        button: { ...button(text.button, TARGET.PRODUCT_GUIDE, true), focus: promotion.productIds[0] },
      };
    },
  },
  {
    key: 'reRegister',
    eligible: (ctx, now) => ctx.jobs.length > 0 && !hasRecentIngJob(ctx, now),
    build: ctx => {
      const text = BANNER_MSG.reRegister;
      return { key: 'reRegister', tag: text.tag, title: text.title(company(ctx)), desc: text.desc, button: button(text.button, TARGET.JOB_REGIST) };
    },
  },
  {
    key: 'coupon',
    eligible: ctx => usableCoupons(ctx).length > 0,
    build: ctx => {
      const text = BANNER_MSG.coupon;
      const coupon = usableCoupons(ctx)[0];
      return {
        key: 'coupon',
        tag: text.tag,
        title: text.title(company(ctx)),
        desc: text.desc(truncate(coupon.name, TEXT_LIMIT.couponName)),
        button: button(text.button, TARGET.COUPON_MANAGE, true),
      };
    },
  },
  passBanner('passExpiring', 'JOB_PASS', TARGET.JOB_PASS_MANAGE),
  passBanner('resumePassExpiring', 'RESUME_PASS', TARGET.TALENT_MANAGE),
  {
    key: 'unreadApplicant',
    eligible: ctx => ctx.unreadApplicants >= 1,
    build: ctx => {
      const text = BANNER_MSG.unreadApplicant;
      return { key: 'unreadApplicant', tag: text.tag, title: text.title(company(ctx)), button: button(text.button, TARGET.APPLICANT_LIST) };
    },
  },
];

/**
 * 지금 보여 줄 수 있는 배너 이름 (BANNERS 순서)
 */
export const listEligibleBanners = (ctx: BannerContext, now: Date): string[] => BANNERS.filter(b => b.eligible(ctx, now)).map(b => b.key);

/**
 * 보여 줄 배너 하나. 영업허가증 배너가 대상이면 그것을, 아니면 대상 중 하나를 random으로 고른다
 * @param random 0 이상 1 미만
 */
export const selectBanner = (ctx: BannerContext, now: Date, random: () => number): BannerModel | null => {
  const keys = listEligibleBanners(ctx, now);
  if (!keys.length) return null;
  const key = BANNER.licenseFirst && keys.includes('license') ? 'license' : pickOne(keys, random);
  return BANNERS.find(b => b.key === key)!.build(ctx, now, random);
};

/**
 * 돌려 보여 줄 배너 전부 (롤링 배너). 영업허가증 배너가 대상이면 맨 앞에 고정하고, 나머지는 BANNERS 순서
 * @param random 같은 종류 안에서 하나를 고를 때 (프로모션·이용권)
 */
export const listBanners = (ctx: BannerContext, now: Date, random: () => number): BannerModel[] => {
  const keys = listEligibleBanners(ctx, now);
  const ordered = BANNER.licenseFirst && keys.includes('license') ? ['license', ...keys.filter(k => k !== 'license')] : keys;
  return ordered.map(key => BANNERS.find(b => b.key === key)!.build(ctx, now, random));
};
