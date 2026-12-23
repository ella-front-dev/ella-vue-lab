// aria-controls·aria-labelledby에 쓰는 id. 컴포넌트마다 겹치지 않게 하나씩 늘린다
let seq = 0;

export function nextUid(prefix = 'ds'): string {
  seq += 1;
  return `${prefix}-${seq}`;
}
