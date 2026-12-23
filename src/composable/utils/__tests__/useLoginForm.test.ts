// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount, flushPromises } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import Path from '@/paths/routingPath';
import useAuthStore from '@/stores/useAuthStore';
import type { LoginData } from '@/types';

const actions = vi.hoisted(() => ({ actionLogin: vi.fn(), actionSocialLogin: vi.fn() }));
const alerts = vi.hoisted(() => ({ showAlert: vi.fn(), showFail: vi.fn() }));
vi.mock('@/composable/actions/useAuth', () => actions);
vi.mock('@/composable/utils/alertUtil', () => alerts);
vi.mock('@/features/biz-home/coachmark/coachmark', () => ({ resetCoachmarkClosed: vi.fn() }));

const { useLoginForm, safeRedirect } = await import('../useLoginForm');

// 테스트에 필요 없는 userName은 뺐다
const company = { accessToken: 'a', refreshToken: 'r', user: { userId: 'c', memberType: 'COMPANY' } } as LoginData;
const person = { accessToken: 'a', refreshToken: 'r', user: { userId: 'p', memberType: 'PERSON' } } as LoginData;

// 컴포저블을 컴포넌트 안에서 실행하고 반환값을 꺼낸다
const setup = async (url = '/login') => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['/login', Path.main, Path.biz.guest, Path.biz.home, '/job/list'].map(path => ({ path, component: { render: () => null } })),
  });
  await router.push(url);
  let api!: ReturnType<typeof useLoginForm>;
  mount(
    defineComponent({
      setup() {
        api = useLoginForm();
        return () => h('div');
      },
    }),
    { global: { plugins: [router] } },
  );
  return { api, router };
};

describe('useLoginForm', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it('아이디나 비밀번호가 비면 요청하지 않고 안내한다', async () => {
    const { api } = await setup();
    api.form.userId = '';
    await api.onLogin();
    expect(alerts.showAlert).toHaveBeenCalledTimes(1);
    expect(actions.actionLogin).not.toHaveBeenCalled();
  });

  it('기업 홈 샘플에서 기업 회원이 로그인하면 토큰을 저장하고 기업 홈으로 간다', async () => {
    actions.actionLogin.mockResolvedValue({ code: '0000', data: company });
    const { api, router } = await setup(Path.biz.guest);
    api.form.userId = 'c';
    api.form.password = 'pw';
    await api.onLogin();
    await flushPromises();
    expect(useAuthStore().isCompany).toBe(true);
    expect(router.currentRoute.value.path).toBe(Path.biz.home);
    expect(api.submitting.value).toBe(false);
  });

  it('채용 공고 샘플의 로그인 화면에서는 기업 회원도 메인으로 간다', async () => {
    actions.actionLogin.mockResolvedValue({ code: '0000', data: company });
    const { api, router } = await setup();
    api.form.userId = 'c';
    api.form.password = 'pw';
    await api.onLogin();
    await flushPromises();
    expect(router.currentRoute.value.path).toBe(Path.main);
  });

  it('개인 회원은 메인으로 가고 redirect가 있으면 그곳으로 간다', async () => {
    actions.actionSocialLogin.mockResolvedValue({ code: '0000', data: person });
    const first = await setup();
    await first.api.onSocial('social-a');
    await flushPromises();
    expect(first.router.currentRoute.value.path).toBe(Path.main);

    actions.actionLogin.mockResolvedValue({ code: '0000', data: company });
    const second = await setup('/login?redirect=/job/list');
    second.api.form.userId = 'c';
    second.api.form.password = 'pw';
    await second.api.onLogin();
    await flushPromises();
    expect(second.router.currentRoute.value.path).toBe('/job/list');
  });

  it('서버가 실패를 알리면 메시지를 보여주고 로그인하지 않는다', async () => {
    const result = { code: 'LOGIN001', msg: '일치하지 않아요.' };
    actions.actionSocialLogin.mockResolvedValue(result);
    const { api } = await setup();
    await api.onSocial('social-b');
    expect(alerts.showFail).toHaveBeenCalledWith(result);
    expect(useAuthStore().isLogin).toBe(false);
  });

  it('요청이 예외로 끝나도 제출 상태를 풀고 안내한다', async () => {
    actions.actionLogin.mockRejectedValue({ response: { data: { msg: '서버 오류' } } });
    const { api } = await setup();
    api.form.userId = 'c';
    api.form.password = 'pw';
    await api.onLogin();
    expect(alerts.showFail).toHaveBeenCalledWith({ msg: '서버 오류' });
    expect(api.submitting.value).toBe(false);
  });

  it('제출 중에는 같은 요청을 다시 보내지 않는다', async () => {
    let finish!: (value: unknown) => void;
    actions.actionSocialLogin.mockReturnValue(new Promise(resolve => (finish = resolve)));
    const { api } = await setup();
    const first = api.onSocial('social-a');
    await api.onSocial('social-b');
    expect(actions.actionSocialLogin).toHaveBeenCalledTimes(1);
    finish({ code: '0000', data: company });
    await first;
  });
});

describe('safeRedirect', () => {
  it('앱 안의 경로만 허용한다', () => {
    expect(safeRedirect('/job/list?x=1')).toBe('/job/list?x=1');
    expect(safeRedirect('//other.example')).toBe(Path.main);
    expect(safeRedirect('https://other.example')).toBe(Path.main);
    expect(safeRedirect(undefined)).toBe(Path.main);
  });
});
