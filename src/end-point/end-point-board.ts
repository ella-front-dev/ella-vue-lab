const PREFIX = import.meta.env.VITE_JOB_PREFIX;

// 공지사항, 자주하는 질문
const board = {
  notices: '/v1/notices',
  faqs: '/v1/faqs',
};

(Object.keys(board) as (keyof typeof board)[]).forEach(key => {
  board[key] = `${PREFIX}${board[key]}`;
});

export default board;
