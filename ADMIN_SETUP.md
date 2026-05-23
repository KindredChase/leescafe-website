# 관리자 기능 설치 가이드

리스카페 사이트의 영업시간/메뉴/공지 팝업을 사장님이 직접 관리할 수 있도록 관리자 페이지를 추가했습니다.

## 1. Firebase 프로젝트 생성 (5분)

1. https://console.firebase.google.com/ 접속
2. **프로젝트 추가** → 이름 `leescafe` (또는 원하는 이름)
3. Google Analytics는 끄셔도 됩니다 (선택)
4. 프로젝트 생성 완료 후 **빌드 > Firestore Database**
5. **데이터베이스 만들기** → 위치는 `asia-northeast3 (Seoul)` → **프로덕션 모드**로 시작
6. **규칙** 탭으로 가서 이 레포의 `firestore.rules` 내용을 붙여넣고 **게시**

## 2. 환경 변수 수집

### A. 웹 앱 자격증명 (NEXT_PUBLIC_FIREBASE_*)

- 프로젝트 콘솔 좌측 상단의 **⚙ 아이콘 > 프로젝트 설정**
- 하단 **앱 추가** → 웹 아이콘(`</>`) 클릭
- 닉네임 `leescafe-web` 입력 → 등록
- 표시되는 `firebaseConfig` 객체의 값들을 `.env.local`에 복사

### B. Admin SDK 자격증명 (FIREBASE_SERVICE_ACCOUNT)

- 같은 **프로젝트 설정** > **서비스 계정** 탭
- **새 비공개 키 생성** 클릭 → JSON 파일 다운로드
- 파일 전체 내용을 한 줄 JSON으로 만들어 `FIREBASE_SERVICE_ACCOUNT` 변수에 입력
  - `private_key` 안의 줄바꿈은 `\n` 문자 그대로 유지
  - 참고: 다운받은 JSON을 그대로 한 줄로 압축하면 됩니다

### C. 관리자 비밀번호 (ADMIN_PASSWORD)

- 사장님께 알려드릴 비밀번호 (예: `Lee2026!`)

### D. 쿠키 서명 키 (ADMIN_COOKIE_SECRET)

- 16자 이상 임의 문자열. 다음 명령으로 생성 가능:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

## 3. 로컬 설정

```bash
cp .env.local.example .env.local
# .env.local 채우기
npm run dev
```

http://localhost:3000/admin/login 에서 비밀번호 로그인 → /admin 진입.

## 4. Vercel 배포 설정

Vercel 대시보드 > 프로젝트 > **Settings > Environment Variables**:

다음 변수를 **Production / Preview / Development** 전부에 추가:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT` (그대로 한 줄 JSON)
- `ADMIN_PASSWORD`
- `ADMIN_COOKIE_SECRET`

저장 후 master에 푸시하면 자동 재배포.

## 5. 사용 방법

- 사장님 안내: `https://leescafe.kr/admin/login` 접속 → 비번 입력
- 지점/메뉴: 인라인 폼에서 수정 후 **저장**
- 공지: **+ 새 공지** 또는 기존 공지 수정 → 시작일·종료일 사이에만 방문자에게 팝업 표시
- 저장 시 사이트 캐시가 자동으로 갱신되어 즉시 반영 (최대 몇 초)

## 6. 데이터 모델 메모

- `data.ts`의 값은 **기본값(fallback)**. Firestore에 같은 id의 문서가 있으면 해당 필드만 덮어씁니다.
- 즉, Firestore가 비어 있어도 사이트는 정상 동작합니다. 사장님이 수정한 필드만 DB에 들어갑니다.
- 메뉴 이미지, 색상(burgundy/forest) 같은 디자인 결정 필드는 어드민에서 수정 불가 — 의도된 설계.
