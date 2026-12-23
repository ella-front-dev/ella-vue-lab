// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import DsAccordion from '../components/DsAccordion.vue';

const items = [
  { key: 'q1', title: '질문 1' },
  { key: 'q2', title: '질문 2' },
];

function make(modelValue = '') {
  return mount(DsAccordion, {
    props: { modelValue, items },
    slots: { panel: '<template #panel="{ item }">답 {{ item.key }}</template>' },
  });
}

describe('DsAccordion', () => {
  it('펼쳐진 항목만 aria-expanded true이고 패널이 보인다', () => {
    const wrapper = make('q2');
    const buttons = wrapper.findAll('button');
    expect(buttons.map((b) => b.attributes('aria-expanded'))).toEqual(['false', 'true']);
    const panels = wrapper.findAll('[role="region"]');
    expect(panels[0].isVisible()).toBe(false);
    expect(panels[1].isVisible()).toBe(true);
  });

  it('버튼이 자기 패널을 가리킨다', () => {
    const wrapper = make();
    const button = wrapper.findAll('button')[0];
    const panel = wrapper.findAll('[role="region"]')[0];
    expect(button.attributes('aria-controls')).toBe(panel.attributes('id'));
    expect(panel.attributes('aria-labelledby')).toBe(button.attributes('id'));
  });

  it('닫힌 항목을 누르면 그 key를, 열린 항목을 누르면 빈 값을 보낸다', async () => {
    const wrapper = make('q1');
    await wrapper.findAll('button')[1].trigger('click');
    await wrapper.findAll('button')[0].trigger('click');
    expect(wrapper.emitted('update:modelValue')).toEqual([['q2'], ['']]);
  });
});
