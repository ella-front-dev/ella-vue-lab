// 라우트 meta에 쓰는 값
import 'vue-router';

export {};

declare module 'vue-router' {
  interface RouteMeta {
    /** 브라우저 탭 제목 (앞부분) */
    title?: string;
    /** 연습장 틀로 그릴 화면 */
    lab?: 'experiment' | 'page';
    /** 헤더 종류: main 기본, common 로고만, none 헤더·푸터 없음 */
    layout?: { pageType: 'main' | 'common' | 'none' };
    /** 로그인해야 볼 수 있다 (가드가 토큰을 확인) */
    requiresAuth?: boolean;
    /** 기업 회원만 */
    companyOnly?: boolean;
    /** 로그인 전 화면 (로그인한 회원은 돌려보낸다) */
    guestOnly?: boolean;
  }
}
