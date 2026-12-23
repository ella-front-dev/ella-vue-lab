/*
 * 배너 노출 엔진 (명세 §3)
 * 회원마다 보여 줄 수 있는 배너를 모두 고른 뒤 하나만 보여 준다
 * 배너를 더하거나 바꿀 때는 BANNERS 배열만 고친다 (조건 함수 + 내용 만들기)
 */
import { BANNER, TEXT_LIMIT } from '@/features/biz-home/shared/config.js';
import { getLicenseBanner } from '@/features/biz-home/company/license.js';
import { BANNER_MSG } from '@/features/biz-home/shared/messages.js';
import { isPassInUse } from '@/features/biz-home/shared/rules.js';
import { TARGET } from '@/features/biz-home/shared/targets.js';
import { daysBetween, isBeforeDeadline, isWithinDaysAgo, pickOne, timeOf, truncate } from '@/features/biz-home/shared/text.js';

/**
 * @typedef {Object} BannerContext
 * @property {string} companyName
 * @property {import('@/features/biz-home/company/license.js').LicenseInfo|null} license
 * @property {{ registeredAt: string, dueAt: string, amount: number }[]} pendingPayments 무통장입금 결제 대기. dueAt이 날짜만 있으면 그날 끝까지
 * @property {{ name: string, desc: string, productIds: string[] }[]} promotions 진행 중 프로모션
 * @property {import('@/features/biz-home/shared/rules.js').Job[]} jobs 내 공고 전체 (없으면 등록 이력 없음)
 * @property {{ name: string, usable: boolean, isFirstPurchase: boolean }[]} coupons
 * @property {import('@/features/biz-home/shared/rules.js').Pass[]} passes
 * @property {number} unreadApplicants 미열람 지원자 수
 */

/**
 * @typedef {Object} BannerModel
 * @property {string} key
 * @property {string} tag
 * @property {string} title
 * @property {string} [desc]
 * @property {{ label: string, disabled?: boolean, target: string, newWindow: boolean, focus?: string }} [button]
 */

const company = ctx => truncate(ctx.companyName, TEXT_LIMIT.companyName);
const button = (label, target, newWindow = false) => ({ label, disabled: false, target, newWindow });

// 입금 기한이 남은 결제 대기 중 가장 최근에 등록한 것
const latestPayment = (ctx, now) =>
  ctx.pendingPayments
    .filter(p => isBeforeDeadline(p.dueAt, now))
    .sort((a, b) => timeOf(b.registeredAt) - timeOf(a.registeredAt))[0];

// 종료일까지 남은 날이 기준 범위 안인 사용 중 이용권
const expiringPasses = (ctx, now, kind) => {
  const { min, max } = BANNER.passExpiringDays;
  return ctx.passes.filter(pass => {
    if (pass.kind !== kind || !isPassInUse(pass, now)) return false;
    const daysLeft = daysBetween(now, pass.endDate);
    return daysLeft >= min && daysLeft <= max;
  });
};

const usableCoupons = ctx => ctx.coupons.filter(c => c.usable && !c.isFirstPurchase);

const hasRecentIngJob = (ctx, now) =>
  ctx.jobs.some(job => job.status === 'OPEN' && isWithinDaysAgo(job.createdAt, now, BANNER.reRegisterWithinDays));

const passBanner = (key, kind, target) => ({
  key,
  eligible: (ctx, now) => expiringPasses(ctx, now, kind).length > 0,
  build: (ctx, now, random) => {
    const pass = pickOne(expiringPasses(ctx, now, kind), random);
    const text = BANNER_MSG[key];
    return { key, tag: text.tag, title: text.title(company(ctx)), desc: text.desc(pass.name, pass.remain), button: button(text.button, target) };
  },
});

export const BANNERS = [
  {
    key: 'license',
    eligible: ctx => getLicenseBanner(ctx.license) !== null,
    build: ctx => getLicenseBanner(ctx.license),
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
        desc: text.desc(latestPayment(ctx, now).amount),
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
 * @param {BannerContext} ctx
 * @param {Date} now
 * @returns {string[]}
 */
export const listEligibleBanners = (ctx, now) => BANNERS.filter(b => b.eligible(ctx, now)).map(b => b.key);

/**
 * 보여 줄 배너 하나. 영업허가증 배너가 대상이면 그것을, 아니면 대상 중 하나를 random으로 고른다
 * @param {BannerContext} ctx
 * @param {Date} now
 * @param {() => number} random 0 이상 1 미만
 * @returns {BannerModel|null}
 */
export const selectBanner = (ctx, now, random) => {
  const keys = listEligibleBanners(ctx, now);
  if (!keys.length) return null;
  const key = BANNER.licenseFirst && keys.includes('license') ? 'license' : pickOne(keys, random);
  return BANNERS.find(b => b.key === key).build(ctx, now, random);
};

/**
 * 돌려 보여 줄 배너 전부 (롤링 배너). 영업허가증 배너가 대상이면 맨 앞에 고정하고, 나머지는 BANNERS 순서
 * @param {BannerContext} ctx
 * @param {Date} now
 * @param {() => number} random 같은 종류 안에서 하나를 고를 때 (프로모션·이용권)
 * @returns {BannerModel[]}
 */
export const listBanners = (ctx, now, random) => {
  const keys = listEligibleBanners(ctx, now);
  const ordered = BANNER.licenseFirst && keys.includes('license') ? ['license', ...keys.filter(k => k !== 'license')] : keys;
  return ordered.map(key => BANNERS.find(b => b.key === key).build(ctx, now, random));
};
