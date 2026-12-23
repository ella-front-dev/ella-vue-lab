// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { mount, type VueWrapper } from '@vue/test-utils';
import DsMenu from '../components/DsMenu.vue';

const items = [
  { key: 'a', label: '가' },
  { key: 'b', label: '나' },
  { key: 'c', label: '다' },
];

const wrappers: VueWrapper[] = [];
function make(props: Record<string, unknown> = {}) {
  const wrapper = mount(DsMenu, { props: { label: '메뉴', items, ...props }, attachTo: document.body });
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
const list = (wrapper: VueWrapper) => wrapper.find('[role="menu"]');
const buttons = (wrapper: VueWrapper) => wrapper.findAll('[role="menuitem"]');

afterEach(() => {
  wrappers.splice(0).forEach((w) => w.unmount());
  document.body.innerHTML = '';
});

describe('DsMenu', () => {
  it('처음에는 접혀 있고 트리거가 메뉴를 가리킨다', () => {
    const wrapper = make();
    const trigger = wrapper.find('.ds-menu-trigger');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(trigger.attributes('aria-controls')).toBe(list(wrapper).attributes('id'));
    expect(list(wrapper).isVisible()).toBe(false);
  });

  it('마우스를 올리면 펼치고 벗어나면 접는다', async () => {
    const wrapper = make();
    pointer(wrapper, 'pointerenter', 'mouse');
    await wrapper.vm.$nextTick();
    expect(list(wrapper).isVisible()).toBe(true);
    pointer(wrapper, 'pointerleave', 'mouse');
    await wrapper.vm.$nextTick();
    expect(list(wrapper).isVisible()).toBe(false);
  });

  it('트리거를 누르면 여닫는다 (터치·키보드)', async () => {
    const wrapper = make();
    await wrapper.find('.ds-menu-trigger').trigger('click');
    expect(wrapper.find('.ds-menu-trigger').attributes('aria-expanded')).toBe('true');
    await wrapper.find('.ds-menu-trigger').trigger('click');
    expect(wrapper.find('.ds-menu-trigger').attributes('aria-expanded')).toBe('false');
  });

  it('마우스로 올려서 열린 뒤 트리거를 클릭해도 닫히지 않는다', async () => {
    const wrapper = make();
    pointer(wrapper, 'pointerenter', 'mouse');
    const trigger = wrapper.find('.ds-menu-trigger');
    const down: PointerLike = new Event('pointerdown', { bubbles: true });
    down.pointerType = 'mouse';
    trigger.element.dispatchEvent(down);
    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');
  });

  it('아래 방향키로 열고 첫 항목으로 초점이 간다. 방향키는 끝에서 돌아온다', async () => {
    const wrapper = make();
    await wrapper.find('.ds-menu-trigger').trigger('keydown', { key: 'ArrowDown' });
    await wrapper.vm.$nextTick();
    const items$ = buttons(wrapper);
    expect(document.activeElement).toBe(items$[0].element);
    await items$[0].trigger('keydown', { key: 'ArrowUp' });
    expect(document.activeElement).toBe(items$[2].element);
    await items$[2].trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(items$[0].element);
  });

  it('Esc로 접고 초점이 트리거로 돌아간다', async () => {
    const wrapper = make();
    await wrapper.find('.ds-menu-trigger').trigger('click');
    await buttons(wrapper)[1].trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.ds-menu-trigger').attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(wrapper.find('.ds-menu-trigger').element);
  });

  it('항목을 고르면 select를 알리고 접는다', async () => {
    const wrapper = make();
    await wrapper.find('.ds-menu-trigger').trigger('click');
    await buttons(wrapper)[1].trigger('click');
    expect(wrapper.emitted('select')![0][0]).toEqual(items[1]);
    expect(wrapper.find('.ds-menu-trigger').attributes('aria-expanded')).toBe('false');
  });

  it('초점이 메뉴 밖으로 나가면 접는다', async () => {
    const wrapper = make();
    await wrapper.find('.ds-menu-trigger').trigger('click');
    await wrapper.find('.ds-menu-trigger').trigger('focusout', { relatedTarget: document.body });
    expect(wrapper.find('.ds-menu-trigger').attributes('aria-expanded')).toBe('false');
  });
});
