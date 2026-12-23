// 공통 디자인 컴포넌트의 항목 타입. 화면은 '@ds'에서 가져온다
export interface DsTabItem {
  key: string;
  label: string;
  count?: number;
}

export interface DsAccordionItem {
  key: string;
  title: string;
}

export interface DsMenuItem {
  key: string;
  label: string;
}
