// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import DsLink from '../components/DsLink.vue';

describe('DsLink', () => {
  it('href가 있으면 a, 없으면 button으로 그린다', () => {
    expect(mount(DsLink, { props: { href: '/x' } }).element.tagName).toBe('A');
    expect(mount(DsLink).element.tagName).toBe('BUTTON');
  });

  it('external이면 새 창과 opener 차단을 붙인다', () => {
    const wrapper = mount(DsLink, { props: { href: 'http://localhost/x', external: true } });
    expect(wrapper.attributes('target')).toBe('_blank');
    expect(wrapper.attributes('rel')).toBe('noopener noreferrer');
  });
});
