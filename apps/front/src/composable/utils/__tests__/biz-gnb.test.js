import { describe, expect, it } from 'vitest';
import { BIZ_MENUS, BIZ_USER_MENU, FOOTER_LINKS, MEMBER_SERVICE_MENU } from '../biz-gnb.js';
import { TARGET } from '../biz-home/targets.js';

const targets = Object.values(TARGET);
const allItems = [
  ...BIZ_MENUS.flatMap((m) => (m.children ?? [m])),
  ...BIZ_USER_MENU,
  ...MEMBER_SERVICE_MENU,
  ...FOOTER_LINKS,
];

describe('기업 메뉴 구성', () => {
  it('target은 비어 있거나 TARGET에 있는 값이다 (오타면 눌러도 항상 "준비 중")', () => {
    allItems.filter((i) => i.target !== undefined).forEach((i) => expect(targets).toContain(i.target));
  });

  it('같은 메뉴 안에서 key가 겹치지 않는다', () => {
    [BIZ_MENUS.map((m) => m.key), ...BIZ_MENUS.filter((m) => m.children).map((m) => m.children.map((c) => c.key)),
      BIZ_USER_MENU.map((i) => i.key), MEMBER_SERVICE_MENU.map((i) => i.key), FOOTER_LINKS.map((i) => i.key)]
      .forEach((keys) => expect(new Set(keys).size).toBe(keys.length));
  });

  it('대메뉴는 하위 메뉴가 있거나 target이 있다', () => {
    BIZ_MENUS.forEach((m) => expect(Boolean(m.children?.length) || Boolean(m.target)).toBe(true));
  });

  it('사용자 메뉴에 로그아웃이 있다', () => {
    expect(BIZ_USER_MENU.some((i) => i.action === 'logout')).toBe(true);
  });

  it('회원 서비스는 개인·기업 홈 두 가지이고 서비스 구분을 가진다', () => {
    expect(MEMBER_SERVICE_MENU.map((i) => i.service)).toEqual(['PERSONAL', 'BIZ']);
    MEMBER_SERVICE_MENU.forEach((i) => expect(i.isHome).toBe(true));
  });
});
