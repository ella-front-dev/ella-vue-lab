# 화면 디자인 기준

샘플 화면의 여백·색·글자를 맞추는 기준이다. 기업 홈(`/samples/biz/home`, `src/styles/biz-home.css`)에 먼저 적용했고, 다른 화면은 부품 교체 때 같은 기준으로 맞춘다.

## 간격
- 4px 배수만 쓴다: 4, 8, 12, 16, 24, 32, 48
- 카드 사이 24px (모바일 16px)
- 큰 영역 사이 48px, 영역 안의 블록(TIP, 부가 서비스 등) 사이 32px
- 제목 아래 16px
- 본문 최대 폭 1200px, 좌우 여백 PC 32px · 모바일 16px

## 카드
- 안 여백 `--eds-size-card-padding`, 모서리 `--eds-radius-card`, 그림자 `--eds-shadow-card-sm`, 테두리 `--eds-color-border-default`
- 카드 안 상자(현황 숫자, 담당자 등)는 모서리 `--eds-radius-control`

## 색
- 테마 변수(`--eds-*`)만 쓴다. 옛 이름(`--primary-blue-*`, `--cool-gray-*`)은 부품 교체 때 없앤다
- 연한 강조 배경은 주 색상을 섞은 틴트를 쓴다 (`color-mix(in srgb, var(--eds-color-action-primary-bg) 8%, var(--eds-color-bg-surface))`, 선은 24%)
- 강조색은 화면당 한두 곳(주요 버튼, 핵심 숫자)에만
- 안내용 파랑(`info`)은 안내 문구에만 쓰고 장식에는 쓰지 않는다

## 글자 위계
| 용도 | 크기 · 굵기 |
|---|---|
| 페이지 제목 | 28px · 700 |
| 영역 제목 | 20px · 700 |
| 카드 제목 | 16px · 600 |
| 본문 | 14px · 400 |
| 보조 글(날짜, 설명) | 13px · 400 · `--eds-color-text-secondary` |
| 배지 · 캡션 | 12px · 500 |

## 부품
- 버튼·배지·카드·입력칸·탭은 ella-ds 부품을 쓴다
- 강조 배지는 ella-ds에 종류가 없어 화면 클래스(`.biz-badge-accent`)로 칠한다 (ella-ds `accent` 배지 후보)
- 빈 상태·불러오는 중·실패 표시는 모든 카드에서 같은 모양으로
