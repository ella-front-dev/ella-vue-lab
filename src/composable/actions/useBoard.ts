import axios from '@/api/useAxios';
import API from '@/end-point/end-points';
import type { Faq, ListData, Notice } from '@/types';

// 공지사항: { size } → { list: [{ noticeId, title, createdAt }] }
export const actionNoticeList = async (params: { size: number }) => {
  const result = await axios.call<ListData<Notice>>({ url: API.board.notices, method: 'GET', params });
  return result?.data;
};

// 자주하는 질문: { size } → { list: [{ faqId, question }] }
export const actionFaqList = async (params: { size: number }) => {
  const result = await axios.call<ListData<Faq>>({ url: API.board.faqs, method: 'GET', params });
  return result?.data;
};
