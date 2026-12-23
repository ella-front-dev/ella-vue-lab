import axios from '@/api/useAxios.js';
import API from '@/end-point/end-points.js';

// 공지사항: { size } → { list: [{ noticeId, title, createdAt }] }
export const actionNoticeList = async params => {
  const result = await axios.call({ url: API.board.notices, method: 'GET', params });
  return result?.data;
};

// 자주하는 질문: { size } → { list: [{ faqId, question }] }
export const actionFaqList = async params => {
  const result = await axios.call({ url: API.board.faqs, method: 'GET', params });
  return result?.data;
};
