// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import DsTabs from '../components/DsTabs.vue';

const items = [
  { key: 'a', label: '첫째', count: 3 },
  { key: 'b', label: '둘째' },
  { key: 'c', label: '셋째' },
];

function make(modelValue = 'a') {
  return mount(DsTabs, {
    props: { modelValue, items, label: '구분' },
    slots: { default: '<p>내용</p>' },
    attachTo: document.body,
  });
}

describe('DsTabs', () => {
  it('선택된 탭만 aria-selected와 tabindex 0을 가진다', () => {
    const tabs = make('b').findAll('[role="tab"]');
    expect(tabs.map((t) => t.attributes('aria-selected'))).toEqual(['false', 'true', 'false']);
    expect(tabs.map((t) => t.attributes('tabindex'))).toEqual(['-1', '0', '-1']);
  });

  it('개수가 있으면 라벨 뒤에 표시한다', () => {
    expect(make().findAll('[role="tab"]')[0].text()).toBe('첫째 (3)');
  });

  it('탭 패널이 선택된 탭을 가리킨다', () => {
    const wrapper = make('c');
    const panel = wrapper.find('[role="tabpanel"]');
    const selected = wrapper.findAll('[role="tab"]')[2];
    expect(panel.attributes('aria-labelledby')).toBe(selected.attributes('id'));
    expect(selected.attributes('aria-controls')).toBe(panel.attributes('id'));
  });

  it('클릭하면 해당 key로 갱신 이벤트를 보낸다', async () => {
    const wrapper = make('a');
    await wrapper.findAll('[role="tab"]')[1].trigger('click');
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['b']);
  });

  it('이미 선택된 탭을 누르면 이벤트를 보내지 않는다', async () => {
    const wrapper = make('a');
    await wrapper.findAll('[role="tab"]')[0].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
  });

  it('오른쪽 방향키는 다음 탭, 마지막에서는 처음으로 돌아간다', async () => {
    const first = make('a');
    await first.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowRight' });
    expect(first.emitted('update:modelValue')![0]).toEqual(['b']);

    const last = make('c');
    await last.findAll('[role="tab"]')[2].trigger('keydown', { key: 'ArrowRight' });
    expect(last.emitted('update:modelValue')![0]).toEqual(['a']);
  });

  it('왼쪽 방향키는 이전 탭, 처음에서는 마지막으로 간다', async () => {
    const wrapper = make('a');
    await wrapper.findAll('[role="tab"]')[0].trigger('keydown', { key: 'ArrowLeft' });
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['c']);
  });

  it('방향키로 옮기면 포커스도 함께 옮겨진다', async () => {
    const wrapper = make('a');
    const tabs = wrapper.findAll('[role="tab"]');
    await tabs[0].trigger('keydown', { key: 'ArrowRight' });
    expect(document.activeElement).toBe(tabs[1].element);
  });

  it('선택값이 목록에 없으면 첫 탭이 키보드 진입점이고 패널은 없는 탭을 가리키지 않는다', () => {
    const wrapper = make('');
    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs.map((t) => t.attributes('tabindex'))).toEqual(['0', '-1', '-1']);
    expect(wrapper.find('[role="tabpanel"]').attributes('aria-labelledby')).toBeUndefined();
  });

  it('key에 공백이 있어도 id가 연결된다', () => {
    const wrapper = mount(DsTabs, {
      props: { modelValue: 'a b', items: [{ key: 'a b', label: '공백' }] },
    });
    const id = wrapper.find('[role="tab"]').attributes('id');
    expect(id).not.toMatch(/\s/);
    expect(wrapper.find('[role="tabpanel"]').attributes('aria-labelledby')).toBe(id);
  });

  it('Home·End는 첫·끝 탭으로 간다', async () => {
    const wrapper = make('b');
    const tabs = wrapper.findAll('[role="tab"]');
    await tabs[1].trigger('keydown', { key: 'End' });
    await tabs[1].trigger('keydown', { key: 'Home' });
    expect(wrapper.emitted('update:modelValue')).toEqual([['c'], ['a']]);
  });
});
