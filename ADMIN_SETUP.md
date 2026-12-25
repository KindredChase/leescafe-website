# 관리자 화면

## 사장님이 쓰는 법

https://leescafe.kr/admin 을 열고 비밀번호를 넣는다. 저장하면 홈페이지에 바로 나타난다(늦어도 5분).

| 탭 | 하는 일 |
|---|---|
| 하루만 다른 영업 | 대관이나 사정으로 하루 쉬거나 일찍 닫는 날을 넣는다. 그날 첫 화면의 "지금 열었나요?"와 지점 쪽, 검색엔진에 알리는 영업시간이 함께 바뀐다. 지난 날짜는 저절로 빠진다. |
| 메뉴 | 이름, 설명, 값, 파는 지점을 고친다. '오늘은 다 떨어졌어요'를 켜면 그날만 품절로 보이고 다음 날 저절로 풀린다. '메뉴판에서 숨기기'는 아예 뺀다. |
| 지점 안내 | 영업시간, 브레이크타임, 쉬는 요일, 전화, 주차, 기다리는 법을 고친다. |
| 공지 | 시작일과 끝나는 날을 정하면 그 사이에만 차양 아래에 쪽지로 걸린다. |

사진과 새 메뉴 추가는 이 화면에서 할 수 없다. 개발자에게 맡긴다.

## 비밀값

세 가지가 필요하다. **이 저장소는 공개라서 값을 파일에 적어 올리지 않는다.**

| 이름 | 쓰임 |
|---|---|
| `ADMIN_PASSWORD` | 관리자 화면 비밀번호 |
| `ADMIN_COOKIE_SECRET` | 로그인 쿠키 서명. 16자 이상 임의 문자열. 바꾸면 모두 로그아웃된다 |
| `FIREBASE_SERVICE_ACCOUNT` | Firestore를 읽고 쓰는 서비스 계정 JSON. 한 줄로 넣는다 |

- 운영: Cloudflare 대시보드 > Workers & Pages > `leescafe-website` > Settings > **Variables and Secrets**(맨 위, 실행 중에 쓰는 값). 아래쪽 Build 안에 있는 변수는 빌드할 때만 쓰이므로 거기에 넣으면 로그인되지 않는다.
- 내 컴퓨터: `.env.local`(git이 무시한다). 값이 없으면 홈페이지는 코드에 적힌 기본값으로 뜨고, 관리자 화면에는 들어갈 수 없다.

비밀번호를 바꾸려면 Cloudflare에서 `ADMIN_PASSWORD`를 고친다. 다시 배포하지 않아도 된다.

## 저장되는 곳

Firestore의 모음 네 개다. 읽고 쓰는 일은 서버만 한다.

| 모음 | 내용 |
|---|---|
| `v2_branches` | 지점에서 고친 칸 |
| `v2_dishes` | 메뉴에서 고친 칸 |
| `v2_days` | 하루만 다른 영업 |
| `notices` | 공지 |

기본값은 `src/lib/shop.ts`와 `src/lib/dishes.ts`에 있고, 저장된 칸만 그 위에 덮인다. 모음이 비어 있어도 홈페이지는 정상으로 뜬다.

2026년 5월에 만든 옛 화면은 `locations`와 `menus`를 썼다. 지금은 읽지 않는다. 옛 버전으로 되돌릴 때를 위해 지우지 않았다.

## 운영 데이터를 건드리지 않고 시험하기

`FIRESTORE_EMULATOR_HOST`를 주면 운영 Firestore 대신 그 주소에 읽고 쓴다. Firebase 에뮬레이터를 켠 뒤 이렇게 띄운다.

```bash
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 ADMIN_PASSWORD=<시험용> ADMIN_COOKIE_SECRET=<시험용 16자 이상> npm run dev
```

저장한 값이 손님 화면에 나오는지는 운영과 같은 모양으로 띄워 본다. 위 세 값을 `.dev.vars`에 적고(git이 무시한다) `npm run build && npx opennextjs-cloudflare preview`를 돌린다. `npm run dev`와 `next start`는 쪽을 새로 만드는 방법이 운영과 달라서, 여기서 되던 저장이 운영에서 안 될 수 있다.
