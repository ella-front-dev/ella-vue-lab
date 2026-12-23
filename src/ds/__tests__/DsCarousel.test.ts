// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import DsCarousel from '../components/DsCarousel.vue';

const items = [{ id: 1 }, { id: 2 }, { id: 3 }];

function make(props: Record<string, unknown> = {}) {
  return mount(DsCarousel, {
    props: { items, interval: 1000, ...props },
    slots: { default: '<template #default="{ item }">{{ item.id }}</template>' },
  });
}

describe('DsCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('간격마다 다음 장으로 넘기고 마지막 다음은 처음으로 돌아간다', async () => {
    const wrapper = make();
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('2/3');
    await vi.advanceTimersByTimeAsync(2000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
  });

  it('정지 버튼을 누르면 넘어가지 않고, 다시 누르면 재개한다', async () => {
    const wrapper = make();
    const toggle = wrapper.findAll('.ds-carousel-btn')[2];
    expect(toggle.attributes('aria-label')).toBe('정지');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-label')).toBe('재생');
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
    await toggle.trigger('click');
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('2/3');
  });

  it('마우스를 올려 두는 동안에는 넘어가지 않는다', async () => {
    const wrapper = make();
    await wrapper.trigger('mouseenter');
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
    await wrapper.trigger('mouseleave');
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('2/3');
  });

  it('보이는 장만 접근 가능하다 (나머지는 aria-hidden과 inert)', () => {
    const slides = make().findAll('.ds-carousel-slide');
    expect(slides.map((s) => s.attributes('aria-hidden'))).toEqual([undefined, 'true', 'true']);
    expect(slides.map((s) => s.attributes('inert'))).toEqual([undefined, '', '']);
  });

  it('autoplay가 false면 처음부터 멈춰 있고 한 장이면 컨트롤이 없다', async () => {
    const stopped = make({ autoplay: false });
    await vi.advanceTimersByTimeAsync(3000);
    expect(stopped.find('.ds-carousel-page').text()).toBe('1/3');
    expect(make({ items: [{ id: 1 }] }).find('.ds-carousel-controls').exists()).toBe(false);
  });

  it('컨트롤에 포커스가 있어도 재생으로 바꾸면 다시 넘어간다', async () => {
    const wrapper = make({ autoplay: false });
    const toggle = wrapper.find('.ds-carousel-toggle-icon').element.parentElement!;
    toggle.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await wrapper.findAll('.ds-carousel-btn')[2].trigger('click');
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('2/3');
  });

  it('슬라이드 안에 포커스가 있는 동안에는 넘어가지 않는다', async () => {
    const wrapper = make();
    await wrapper.find('.ds-carousel-viewport').trigger('focusin');
    await vi.advanceTimersByTimeAsync(3000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
    await wrapper.find('.ds-carousel-viewport').trigger('focusout');
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.find('.ds-carousel-page').text()).toBe('2/3');
  });

  it('이전·다음 버튼으로 직접 넘기고 끝에서는 반대쪽으로 이어진다', async () => {
    const wrapper = make({ autoplay: false });
    const [prev, next] = wrapper.findAll('.ds-carousel-btn');
    await prev.trigger('click');
    expect(wrapper.find('.ds-carousel-page').text()).toBe('3/3');
    await next.trigger('click');
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/3');
  });

  it('정지·재생을 반복해도 타이머가 겹치지 않고, 제거하면 모두 정리된다', async () => {
    const wrapper = make();
    const toggle = wrapper.findAll('.ds-carousel-btn')[2];
    await toggle.trigger('click');
    await toggle.trigger('click');
    await toggle.trigger('click');
    await toggle.trigger('click');
    expect(vi.getTimerCount()).toBe(1);
    wrapper.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('항목이 줄어 현재 위치가 범위를 벗어나면 처음으로 돌아간다', async () => {
    const wrapper = make({ autoplay: false });
    await wrapper.findAll('.ds-carousel-btn')[0].trigger('click');
    expect(wrapper.find('.ds-carousel-page').text()).toBe('3/3');
    await wrapper.setProps({ items: [{ id: 1 }, { id: 2 }] });
    expect(wrapper.find('.ds-carousel-page').text()).toBe('1/2');
  });

  it('넘어갈 때 change 이벤트를 보낸다', async () => {
    const wrapper = make();
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.emitted('change')).toEqual([[1]]);
  });
});
