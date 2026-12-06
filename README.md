# 냥동산

고양이별로 간 우리 아이가 지금 다른 고양이들과 아프지 않고 행복하게 지내는 모습을 보러 오는 곳이에요.
허들링 클럽 6회차 사이클 "나만의 MVP 만들고 홍보하기" 스타터 템플릿 구조를 따라요.
Next.js(App Router, TypeScript)와 Tailwind CSS로 만들어져 있고, Vercel로 배포해요.

## 이렇게 써요

1. 폴더에서 처음 한 번만 필요한 프로그램을 설치해요.
   ```bash
   npm install
   ```
2. 개발 서버를 켜요.
   ```bash
   npm run dev
   ```
3. 브라우저에서 http://localhost:3000 을 열면 3D 냥동산이 보여요.

## 폴더 안내

- `CLAUDE.md` — Claude가 작업 전에 읽는 규칙이에요. "내 서비스" 칸에 냥동산 정보를 적어 뒀어요.
- `docs/` — 1주차 문서 4개(시장조사, 인터뷰, 도메인 스토리, PRD)예요.
- `public/nyangdongsan.html` — 첫 화면(3D 냥동산)이에요. 여기를 고치면 화면이 바뀌어요.
- `public/pose5.js`, `public/pose6.js` — 고양이 자세 그림을 그리는 코드예요.
- `next.config.ts` — 첫 화면("/")에 `nyangdongsan.html`을 보여 주도록 연결해 둔 곳이에요.

## 주의

비밀 키(`.env`, API 키, 비밀번호)는 코드나 GitHub에 올리지 마세요.
