// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import DsTooltip from '../components/DsTooltip.vue';

const wrappers: VueWrapper[] = [];
function make(props: Record<string, unknown> = {}) {
  const wrapper = mount(DsTooltip, {
    props: { text: '전체 사유', ...props },
    slots: { default: '<span>줄임…</span>' },
    attachTo: document.body,
  });
  wrappers.push(wrapper);
  return wrapper;
}
// jsdom에는 PointerEvent가 없어 Event에 pointerType만 붙인다
type PointerLike = Event & { pointerType?: string };
const pointer = (wrapper: VueWrapper, type: string, pointerType: string) => {
  const e: PointerLike = new Event(type, { bubbles: true });
  e.pointerType = pointerType;
  wrapper.element.dispatchEvent(e);
};
const bubble = (wrapper: VueWrapper) => wrapper.find('[role="tooltip"]');

afterEach(() => {
  wrappers.splice(0).forEach((w) => w.unmount());
  document.body.innerHTML = '';
});

describe('DsTooltip', () => {
  it('처음에는 말풍선이 없다', () => {
    expect(bubble(make()).exists()).toBe(false);
  });

  it('마우스를 올리면 열리고 벗어나면 닫힌다', async () => {
    const wrapper = make();
    pointer(wrapper, 'pointerenter', 'mouse');
    await wrapper.vm.$nextTick();
    expect(bubble(wrapper).text()).toBe('전체 사유');
    expect(wrapper.attributes('aria-describedby')).toBe(bubble(wrapper).attributes('id'));
    pointer(wrapper, 'pointerleave', 'mouse');
    await wrapper.vm.$nextTick();
    expect(bubble(wrapper).exists()).toBe(false);
    expect(wrapper.attributes('aria-describedby')).toBeUndefined();
  });

  it('키보드 초점으로 열리고 Esc로 닫힌다', async () => {
    const wrapper = make();
    await wrapper.trigger('focus');
    expect(bubble(wrapper).exists()).toBe(true);
    await wrapper.trigger('keydown', { key: 'Escape' });
    expect(bubble(wrapper).exists()).toBe(false);
  });

  it('터치는 탭하면 열고 한 번 더 탭하면 닫는다', async () => {
    const wrapper = make();
    pointer(wrapper, 'pointerdown', 'touch');
    await wrapper.trigger('click');
    expect(bubble(wrapper).exists()).toBe(true);
    pointer(wrapper, 'pointerdown', 'touch');
    await wrapper.trigger('click');
    expect(bubble(wrapper).exists()).toBe(false);
  });

  it('터치 탭에서 초점이 먼저 와도 한 번 탭하면 열린다', async () => {
    const wrapper = make();
    pointer(wrapper, 'pointerdown', 'touch');
    await wrapper.trigger('focus');
    await wrapper.trigger('click');
    expect(bubble(wrapper).exists()).toBe(true);
  });

  it('사라질 때 바깥 탭 리스너를 걷는다', () => {
    const wrapper = make();
    const spy = vi.spyOn(document, 'removeEventListener');
    wrapper.unmount();
    expect(spy).toHaveBeenCalledWith('pointerdown', expect.any(Function));
    spy.mockRestore();
  });

  it('바깥을 누르면 닫힌다', async () => {
    const wrapper = make();
    await wrapper.trigger('focus');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await wrapper.vm.$nextTick();
    expect(bubble(wrapper).exists()).toBe(false);
  });

  it('placement 클래스를 붙인다', async () => {
    const wrapper = make({ placement: 'top' });
    await wrapper.trigger('focus');
    expect(bubble(wrapper).classes()).toContain('is-top');
  });
});
