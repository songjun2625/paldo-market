# 🌾 팔도장터 (Paldo Market)

전국 8도 산지직송 지역특산품 커머스 데모 사이트.

## 라이브 데모
GitHub Pages: `https://songjun2625.github.io/paldo-market/`

## 구성
- `index.html` — 메인 (Hero / Features / 상품 그리드 / Story / Footer)
- `css/style.css` — 디자인 토큰 + 반응형 스타일
- `js/app.js` — 장바구니 상태(localStorage) · 지역 필터 · 토스트
- `data/products.js` — 상품 데이터 (제주 한라봉, 영광 굴비, 안동소주, 횡성한우, 보성 녹차 등 12종)

## 기능
- 지역(팔도) 필터
- 장바구니 담기 / 수량 조절 / 삭제 (localStorage 지속)
- 5만원 이상 무료배송 자동 계산
- 모바일 반응형
- Pretendard Variable 웹폰트

## 기술
- Vanilla HTML / CSS / JavaScript (프레임워크 없음)
- 정적 사이트 → GitHub Pages 즉시 호스팅
- 외부 의존성: Pretendard CDN, Unsplash 이미지

## 외부 연동
- 도메인: GitHub Pages 기본 도메인 (`*.github.io`) — 외부 어디서든 접속 가능
- 결제 / 카탈로그 API / 헤드리스 CMS 연동 시 `data/products.js`를 fetch 호출로 교체
