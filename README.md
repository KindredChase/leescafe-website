# 리스카페 웹사이트 (leescafe.kr)

캐주얼 아메리칸 다이너 **리스카페**의 공식 홍보 웹사이트.
판교 · 정자 · 여의도 3개 지점, 시그니처 메뉴, 브랜드 스토리를 소개하는 단일 페이지 사이트입니다.

- **라이브:** https://leescafe.kr
- **레포:** https://github.com/KindredChase/leescafe-website

## 기술 스택

- Next.js 16 (App Router, Turbopack) · React 19 · TypeScript
- Tailwind CSS 4
- framer-motion — 스크롤 인 애니메이션
- lucide-react — 아이콘

## 실행

```bash
npm install
npm run dev      # 개발 서버 — http://localhost:3000
npm run build    # 프로덕션 빌드
npm run start    # 빌드 결과 실행
```

## ⚠️ 배포

**`master` 브랜치에 푸시하면 Vercel이 자동으로 배포**합니다 → leescafe.kr (Cloudflare 경유).

- 별도 배포 명령이 필요 없습니다. `git push origin master` 가 곧 배포입니다.
- GitHub Actions나 수동 `vercel` CLI 명령은 쓰지 않습니다.
- Vercel 프로젝트는 GitHub 레포에 연결되어 있으며, 로컬에는 `.vercel` 링크가 없습니다.

## 콘텐츠 수정

메뉴 · 지점 · 영업시간 · 주소 · 브랜드 카피 등 **모든 텍스트 콘텐츠는 한 파일**에 모여 있습니다:

> **`src/lib/data.ts`**

영업시간이나 메뉴 설명을 바꿀 때 컴포넌트 JSX를 건드릴 필요 없이 이 파일만 수정하면 됩니다.

## 디자인 시스템

사이트의 비주얼은 **Claude Design 핸드오프**(`lee-s-cafe-design-system`)를 코드로 이식한 것입니다.

- **색** — 포레스트그린 `#074701` + 크림 `#FFFBE7` 2색 브랜드
- **폰트 3종**
  - **Pretendard** — 본문·UI. 한글 가변 폰트, `src/fonts/`에 로컬 번들
  - **DM Serif Display** — 워드마크·라틴 디스플레이 (Google Fonts)
  - **Noto Serif KR** — 한글 디스플레이 제목 (Google Fonts). DM Serif Display에 한글 글리프가 없어 추가한 보완 서체
- **토큰** — 색·섀도·모션 값은 전부 `src/app/globals.css`의 `:root` / `@theme`에 정의
- 워드마크 "Lees"는 **정자체**입니다 (이탤릭 아님)

## ⚠️ 이미지

`next.config.ts`에서 `images.unoptimized: true` — **Next.js 이미지 최적화가 꺼져 있습니다.**
→ 이미지는 반드시 **미리 웹용으로 압축**해서 넣어야 합니다. 원본 대용량 PNG를 그대로 두면 그대로 배포됩니다.

- `public/menu/` — 메뉴 사진 6장, 히어로 2종
  - `hero-main.jpg` — 데스크톱용 가로 히어로
  - `hero-main-mobile.jpg` — 모바일용 세로 히어로
- `public/brand/` — 보태니컬 장식 이미지

## 구조

```
src/
  app/         layout.tsx · page.tsx · globals.css(디자인 토큰)
  components/  Nav · Hero · BrandStory · SignatureMenu · SpaceMood · Locations · Footer
  lib/         data.ts(콘텐츠) · animations.ts
  fonts/       PretendardVariable.woff2
```

> 참고: `src/components/VisitInfo.tsx`는 현재 **미사용** 컴포넌트입니다 (방문 안내 내용은 `Locations`에 통합됨).
