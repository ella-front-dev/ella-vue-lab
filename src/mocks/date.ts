// MSW 데이터의 날짜 도구. 모든 날짜는 오늘 기준으로 만든다 (브라우저 시각)

const pad = (n: number) => `${n}`.padStart(2, '0');

// Date → 'YYYY-MM-DD'
export const dateText = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const addDays = (base: Date | string | number, days: number): Date => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
};

// 오늘부터 offset일 뒤(음수면 전)의 'YYYY-MM-DD'
export const dayText = (offset = 0) => dateText(addDays(new Date(), offset));

// 'YYYY-MM-DD' + 시각 → 'YYYY-MM-DD HH:mm:ss'
export const atTime = (date: string, hour: number = 9, minute: number = 0): string => `${date} ${pad(hour)}:${pad(minute)}:00`;

// 지금 시각 'YYYY-MM-DD HH:mm:ss'
export const nowText = () => {
  const d = new Date();
  return `${dateText(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

// 'YYYY-MM-DD…' 값을 days만큼 옮긴다 (시각 부분은 그대로). 값이 없으면 그대로
export const shiftText = <T extends string | null | undefined>(value: T, days: number): T | string => {
  if (!value) return value;
  const [date, time] = value.split(' ');
  const [y, m, d] = date.split('-').map(Number);
  const moved = dateText(addDays(new Date(y, m - 1, d), days));
  return time ? `${moved} ${time}` : moved;
};
