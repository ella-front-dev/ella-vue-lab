// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import DsButton from '../components/DsButton.vue';
import DsLink from '../components/DsLink.vue';
import DsTextField from '../components/DsTextField.vue';

describe('DsButton', () => {
  it('기본 type은 button이라 폼을 제출하지 않는다', () => {
    expect(mount(DsButton, { slots: { default: '확인' } }).attributes('type')).toBe('button');
  });

  it('loading이면 눌리지 않고 aria-busy가 켜진다', async () => {
    const wrapper = mount(DsButton, { props: { loading: true }, slots: { default: '확인' } });
    expect(wrapper.attributes('disabled')).toBeDefined();
    expect(wrapper.attributes('aria-busy')).toBe('true');
    await wrapper.trigger('click');
    expect(wrapper.emitted('click')).toBeUndefined();
  });

  it('variant·size를 클래스로 나타낸다', () => {
    const wrapper = mount(DsButton, { props: { variant: 'primary', size: 'lg', block: true } });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['is-primary', 'is-lg', 'is-block']));
  });
});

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

describe('DsTextField', () => {
  it('입력하면 update:modelValue를 보낸다', async () => {
    const wrapper = mount(DsTextField, { props: { modelValue: '' } });
    await wrapper.find('input').setValue('abc');
    expect(wrapper.emitted('update:modelValue')).toEqual([['abc']]);
  });

  it('label과 input이 연결되고 나머지 속성은 input에 붙는다', () => {
    const wrapper = mount(DsTextField, { props: { label: '아이디' }, attrs: { autocomplete: 'username' } });
    const input = wrapper.find('input');
    expect(wrapper.find('label').attributes('for')).toBe(input.attributes('id'));
    expect(input.attributes('autocomplete')).toBe('username');
    expect(wrapper.attributes('autocomplete')).toBeUndefined();
  });

  it('넘긴 aria-describedby와 안내 문구 id를 함께 건다', () => {
    const wrapper = mount(DsTextField, { props: { hint: '안내' }, attrs: { 'aria-describedby': 'outer' } });
    const ids = wrapper.find('input').attributes('aria-describedby').split(' ');
    expect(ids).toEqual(['outer', wrapper.find('.ds-textfield-hint').attributes('id')]);
  });

  it('class·style은 감싸개에, 나머지는 input에 붙는다', () => {
    const wrapper = mount(DsTextField, { attrs: { class: 'mine', style: 'width: 10px', name: 'user' } });
    expect(wrapper.classes()).toContain('mine');
    expect(wrapper.find('input').classes()).not.toContain('mine');
    expect(wrapper.find('input').attributes('name')).toBe('user');
  });

  it('invalid인 안내 문구는 alert로 읽힌다', () => {
    const wrapper = mount(DsTextField, { props: { invalid: true, hint: '필수' } });
    expect(wrapper.find('.ds-textfield-hint').attributes('role')).toBe('alert');
  });

  it('invalid이면 aria-invalid와 안내 문구 연결을 붙인다', () => {
    const wrapper = mount(DsTextField, { props: { invalid: true, hint: '필수입니다' } });
    const input = wrapper.find('input');
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe(wrapper.find('.ds-textfield-hint').attributes('id'));
  });
});
