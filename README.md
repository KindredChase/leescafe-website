# 리스카페 홈페이지 (leescafe.kr)

미국식 식당 **리스카페**의 홈페이지. 판교 · 정자 · 여의도 세 지점, 메뉴 36가지, 대관을 안내한다.

- 운영: https://leescafe.kr
- 관리자 화면: https://leescafe.kr/admin (쓰는 법은 [ADMIN_SETUP.md](ADMIN_SETUP.md))

> **이 저장소는 공개다.** 비밀값, 원본 사진, 조사 자료, 임시 주소를 넣지 않는다.

## 실행

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Cloudflare에 올릴 모양으로 빌드한다(.open-next). next build는 그 안에서 돈다
npm run lint
```

Next.js 16(App Router) · React 19 · TypeScript. 화면에 쓰는 그 밖의 의존성은 없다. OpenNext와 wrangler는 Cloudflare에 올리는 도구다. 스타일은 `src/app/(site)/site.css` 한 장이다.

## 배포

**`master`에 푸시하면 곧바로 운영에 올라간다.** Cloudflare Workers가 저장소를 받아 `npm run build`와 `npx wrangler deploy`를 돌린다(Worker 이름 `leescafe-website`).

| 파일 | 정하는 것 |
|---|---|
| `open-next.config.ts` | 만들어 둔 쪽을 언제 새로 만드나. 관리자 화면에서 저장하면 바로, 그 밖에는 5분마다 |
| `wrangler.jsonc` | Worker 이름과, 위 일을 맡는 저장소(R2) · Durable Object 연결 |

**두 파일을 지우지 않는다.** 없으면 Cloudflare가 기본 설정을 만들어 쓰는데, 거기에는 쪽을 새로 만드는 장치가 없다. 배포는 되지만 관리자 화면에서 저장한 값이 손님 화면에 나오지 않는다(2026-12-25에 겪었다).

되돌릴 때는 Cloudflare 대시보드의 Deployments에서 앞 버전을 고른다. 2026-12-25 저녁에 Durable Object를 더하기 전 버전으로는 대시보드에서 돌아갈 수 없다. 그때는 `src`만 옛 커밋으로 되돌려 푸시한다.

올리기 전에 빌드한 사이트를 켜 두고 두 점검을 돌린다.

```bash
npm run build && npx opennextjs-cloudflare preview --port 3412
npm run check -- http://localhost:3412                  # 제목, 설명, 구조화 데이터, 링크, 그림, 404, 보안 헤더
node scripts/check-browser.mjs http://localhost:3412    # 화면 오류, 못 받은 파일, 옆 넘침, 쪽 넘기기
```

HTML만 읽는 점검은 '열면 멈추는 화면'을 모른다. 둘 다 돌린다.

## 어디를 고치나

| 고칠 것 | 파일 |
|---|---|
| 지점, 영업시간, 주차, 대관 인원 | `src/lib/shop.ts` |
| 메뉴, 값, 파는 지점, 제철 | `src/lib/dishes.ts` |
| 자주 묻는 것 | `src/lib/faq.ts` |
| 기간이 있는 소식, 컬리 상품 | `src/lib/news.ts` |
| 제목, 설명, 구조화 데이터 | `src/lib/seo.ts`와 각 쪽의 `metadata` |

사장님이 관리자 화면에서 고친 값은 Firestore에 저장되고, 위 파일의 값 위에 덮인다(`src/lib/dataLive.ts`). 파일을 고쳤는데 화면이 그대로면 관리자 화면에 저장된 값이 있는지 본다.

### 고친 뒤에 할 일

- **문구**: `python scripts/build-fonts.py`. 글꼴에 사이트에서 쓰는 글자만 담았다. 새 글자가 들어가면 다시 만든다.
- **첫 화면이나 간판 사진**: 개발 서버를 켜고 `node scripts/og.mjs http://localhost:3000`. 공유할 때 보이는 그림 여섯 장을 다시 만든다.
- **내용이 크게 바뀜**: `src/app/sitemap.ts`의 `UPDATED`를 그날로 바꾼다.

## 그림

이미지 최적화가 꺼져 있다(`images.unoptimized`). 크기별 파일을 미리 만들어 넣는다.

- `public/dish/<이름>-480.webp`, `-960.webp`: 배경을 오려낸 음식
- `public/photo/<이름>-560.webp`, `-1080.webp`: 매장 사진
- 새 그림의 크기는 `src/lib/images.json`에 적는다.

음식, 접시, 글자는 실제 사진만 쓴다. 생성 이미지로 바꾸지 않는다.

음식 색은 매장에서 실제로 나오는 색에 맞춘다. 지금 사진은 2026-12-25에 매장 사진과 대조해 색을 맞춘 것이다. **음식 사진을 바꾸면 `src/lib/images.ts`의 `DISH_V`를 하나 올린다.** 브라우저가 `/dish/`를 30일 저장해서, 올리지 않으면 다녀간 손님에게 옛 사진이 보인다.

## 알아 둘 것

- **지점 쪽은 고정 경로다**(`src/app/(site)/pangyo` 등). `[branch]` 하나로 합치지 않는다. Next 16.2에서 `dynamicParams = false`인 경로는 관리자 화면에서 저장할 때(`revalidatePath`) 404로 바뀌었다.
- **첫 구역 아래는 첫 그림이 뜬 뒤에 자리를 잡는다**(`site.css`의 '미뤄 놓기' → `Motion.tsx`가 한 구역씩 푼다). 휴대폰에서 첫 화면이 2.4초에서 1.6초로 빨라졌다. `main` 바로 아래의 `<section>`은 저절로 미뤄진다. 화면 여러 장 길이의 내용을 넣을 때는 `<section>`을 나눈다.
- **배포한 직후 5분쯤은 관리자 화면에서 저장한 값 대신 파일의 기본값이 보인다.** 빌드할 때는 Firestore를 읽지 않고 쪽을 만들기 때문이다. 5분이 지나 손님이 오면 새로 만든다. 급하면 관리자 화면에서 한 번 저장한다.
- 시각은 모두 한국 시각으로 셈한다(`kstNow`). 오후 5시가 지나면 저녁 화면부터 보인다.
- 브라우저에만 남는 것: 담은 메뉴(`lees-tray`), 고른 지점(`lees-branch`), 닫은 공지. 서버로 보내지 않는다.
- 휴대폰 화면은 크롬 흉내만으로 끝내지 않는다. 2026-12-25에 아이폰 사파리에서만 날짜 칸이 화면 밖으로 나갔다.
