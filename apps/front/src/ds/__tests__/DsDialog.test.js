// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import DsDialog from '../components/DsDialog.vue';
import DsChip from '../components/DsChip.vue';

const slots = {
  default: '<input id="in" />',
  actions: '<button id="ok" type="button">확인</button>',
};

const wrappers = [];
function make(props = {}) {
  const wrapper = mount(DsDialog, {
    props: { modelValue: true, title: '안내', ...props },
    slots,
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  return wrapper;
}
const dialog = () => document.body.querySelector('[role="dialog"]');

afterEach(() => {
  wrappers.splice(0).forEach((w) => w.unmount());
  document.body.innerHTML = '';
  document.body.style.overflow = '';
});

describe('DsDialog', () => {
  it('열리면 제목에 연결된 모달 대화상자가 보이고 첫 요소로 초점이 간다', async () => {
    make();
    await Promise.resolve();
    await Promise.resolve();
    const el = dialog();
    expect(el.getAttribute('aria-modal')).toBe('true');
    expect(document.getElementById(el.getAttribute('aria-labelledby')).textContent).toBe('안내');
    expect(document.activeElement.id).toBe('in');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('닫혀 있으면 그리지 않는다', () => {
    make({ modelValue: false });
    expect(dialog()).toBeNull();
  });

  it('Esc로 닫기를 요청한다', async () => {
    const wrapper = make();
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('바깥을 누르면 닫기를 요청한다', () => {
    const wrapper = make();
    document.body.querySelector('.ds-dialog-overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([false]);
  });

  it('persistent면 Esc·바깥 클릭으로 닫히지 않는다', () => {
    const wrapper = make({ persistent: true });
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    document.body.querySelector('.ds-dialog-overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('마지막 요소에서 Tab을 누르면 처음으로, 처음에서 Shift+Tab이면 마지막으로 돈다', async () => {
    make();
    await Promise.resolve();
    await Promise.resolve();
    const ok = document.getElementById('ok');
    ok.focus();
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement.id).toBe('in');
    dialog().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    expect(document.activeElement.id).toBe('ok');
  });

  it('닫히면 열기 전에 있던 요소로 초점이 돌아가고 스크롤 잠금이 풀린다', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const wrapper = make();
    await Promise.resolve();
    await Promise.resolve();
    await wrapper.setProps({ modelValue: false });
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
  });

  it('부모가 대화상자를 통째로 없애도 초점이 돌아가고 스크롤 잠금이 풀린다', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const wrapper = make();
    await Promise.resolve();
    await Promise.resolve();
    wrapper.unmount();
    expect(document.activeElement).toBe(opener);
    expect(document.body.style.overflow).toBe('');
  });
});

describe('DsChip', () => {
  it('tone·size 클래스를 붙인다', () => {
    const wrapper = mount(DsChip, { props: { tone: 'neutral', size: 'md' }, slots: { default: '추천' } });
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ds-chip', 'is-neutral', 'is-md']));
    expect(wrapper.text()).toBe('추천');
  });

  it('기본은 primary·sm', () => {
    expect(mount(DsChip).classes()).toEqual(expect.arrayContaining(['is-primary', 'is-sm']));
  });
});
