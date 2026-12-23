// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { BANNERS, INTRO_TABS, SOCIAL_LOGINS } from '@/features/biz-guest/content.js';

const board = vi.hoisted(() => ({ actionNoticeList: vi.fn(), actionFaqList: vi.fn() }));
const auth = vi.hoisted(() => ({ actionLogin: vi.fn(), actionSocialLogin: vi.fn() }));
vi.mock('@/composable/actions/useBoard.js', () => board);
vi.mock('@/composable/actions/useAuth.js', () => auth);
vi.mock('@/composable/utils/alertUtil.js', () => ({ showAlert: vi.fn(), showFail: vi.fn() }));

// 게시판 카드는 이 테스트의 대상이 아니라 항목만 그리는 대역으로 바꾼다 (처음에는 Vuetify CSS import 때문이었다)
vi.mock('@/features/biz-home/board/BizBoardCard.vue', () => ({
  default: {
    props: ['title', 'items'],
    template: '<div class="board-stub"><p>{{ title }}</p><p v-if="!items.length">등록된 글이 없어요.</p><p v-for="i in items" :key="i.id">{{ i.text }}</p></div>',
  },
}));

const BizGuest =(await import('../BizGuest.vue')).default;

const mountPage = async () => {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: { render: () => null } }] });
  await router.push('/');
  const wrapper = mount(BizGuest, {
    global: { plugins: [router] },
  });
  await flushPromises();
  return wrapper;
};

describe('BizGuest (로그인 전 기업 화면)', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
    board.actionNoticeList.mockResolvedValue({ code: '0000', data: { list: [{ noticeId: 1, title: '공지 하나', createdAt: '2026-01-01' }] } });
    board.actionFaqList.mockResolvedValue({ code: '0000', data: { list: [{ faqId: 1, question: '질문 하나' }] } });
  });

  it('배너·소개 탭·공지·FAQ·로그인 폼과 간편 로그인 버튼을 그린다', async () => {
    const wrapper = await mountPage();
    expect(wrapper.findAll('.ds-carousel-slide')).toHaveLength(BANNERS.length);
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(INTRO_TABS.length);
    expect(wrapper.text()).toContain('공지 하나');
    expect(wrapper.text()).toContain('질문 하나');
    expect(wrapper.find('input[autocomplete="username"]').exists()).toBe(true);
    // 간편 로그인은 로고 버튼이라 이름은 aria-label로 읽힌다
    const socialNames = wrapper.findAll('.biz-guest-social button').map(b => b.attributes('aria-label'));
    expect(socialNames).toEqual(SOCIAL_LOGINS.map(s => s.label));
  });

  it('탭을 누르면 해당 소개가 보인다', async () => {
    const wrapper = await mountPage();
    expect(wrapper.find('[role="tabpanel"]').text()).toContain(INTRO_TABS[0].text);
    await wrapper.findAll('[role="tab"]')[1].trigger('click');
    expect(wrapper.find('[role="tabpanel"]').text()).toContain(INTRO_TABS[1].text);
  });

  it('공지·FAQ를 못 받아도 나머지 화면은 그려진다', async () => {
    board.actionNoticeList.mockRejectedValue(new Error('x'));
    board.actionFaqList.mockResolvedValue({ code: 'E500', msg: '실패' });
    const wrapper = await mountPage();
    expect(wrapper.text()).toContain('등록된 글이 없어요.');
    expect(wrapper.findAll('.ds-carousel-slide')).toHaveLength(BANNERS.length);
  });

  it('간편 로그인 버튼을 누르면 해당 제공자로 요청한다', async () => {
    auth.actionSocialLogin.mockResolvedValue({ code: 'E1', msg: '실패' });
    const wrapper = await mountPage();
    const button = wrapper.findAll('.biz-guest-social button')[2];
    await button.trigger('click');
    expect(auth.actionSocialLogin).toHaveBeenCalledWith({ provider: SOCIAL_LOGINS[2].key });
  });
});
