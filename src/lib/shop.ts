/**
 * 지점 · 영업시간의 정본.
 *
 * 영업시간은 글이 아니라 값으로 둔다. 화면의 '지금 영업 중', 시간 막대, 검색용 구조화 데이터,
 * 안내 문구가 모두 여기서 나와서 서로 어긋날 수 없다.
 * 관리자 화면에서 저장한 값은 `dataLive.ts`에서 이 위에 덮인다.
 */

export type BranchId = "pangyo" | "jeongja" | "yeouido";

export type Hours = {
  open: string; // "10:00"
  close: string; // "16:30"
  lastOrder: string; // 그날 마지막 주문
  rest: { from: string; to: string; lastOrder: string } | null; // 브레이크타임
  closedDays: number[]; // 0=일 … 6=토
};

export type Branch = {
  id: BranchId;
  no: number; // 차양에 적힌 번지수
  name: string; // "판교점"
  short: string; // "판교"
  en: string; // 유리문에 적힌 이름
  since: number;
  region: string;
  locality: string;
  street: string;
  detail: string;
  lat: number;
  lng: number;
  phone: string;
  placeId: string;
  tag: string; // 어디의 어떤 집인지 한 줄
  way: string; // 찾아오는 길 한 줄
  parking: string;
  waiting: string;
  hours: Hours;
  party: { min: number; max: number };
  /** 이 지점만의 사정. 고를 때 도움이 되는 것만 적는다. */
  good: string[];
  know: string[];
};

export const SITE = "https://leescafe.kr";
export const INSTAGRAM = "https://www.instagram.com/leesfamouscafe/";
export const INSTAGRAM_DM = "https://ig.me/m/leesfamouscafe";
export const EMAIL = "leesfamouscafe@naver.com";

export const branches: Branch[] = [
  {
    id: "pangyo",
    no: 29,
    name: "판교점",
    short: "판교",
    en: "Pankyo",
    since: 2020,
    region: "경기도",
    locality: "성남시 분당구",
    street: "판교역로2번길 29",
    detail: "1층 (백현동 카페거리)",
    lat: 37.386075,
    lng: 127.1121445,
    phone: "0507-1468-6301",
    placeId: "1146807621",
    tag: "백현동 카페거리의 미국식 브런치",
    way: "백현동 카페거리 안, 초록 차양에 29라고 적힌 집",
    parking: "백현동 카페거리 공영주차장에 대고 영수증을 보여 주세요. 2시간 지원합니다.",
    waiting: "매장 앞 대기 명단에 이름을 적어 주세요.",
    hours: { open: "10:00", close: "16:30", lastOrder: "16:00", rest: null, closedDays: [] },
    party: { min: 8, max: 12 },
    good: ["볕 드는 테라스", "혼자 앉기 좋은 바 자리", "브레이크타임 없음"],
    know: [
      "자리가 좁아서 붐비는 시간에는 네 분까지만 함께 앉을 수 있어요.",
      "테라스를 포함해 반려동물과 함께 식사할 수 없어요.",
      "스테이크 · 로스트 치킨 · 치오피노 · 디저트 토스트는 정자점과 여의도점에만 있어요.",
    ],
  },
  {
    id: "jeongja",
    no: 210,
    name: "정자점",
    short: "정자",
    en: "Jeongja",
    since: 2022,
    region: "경기도",
    locality: "성남시 분당구",
    street: "정자일로 210",
    detail: "120호 (동양 정자 파라곤)",
    lat: 37.3689028,
    lng: 127.1062933,
    phone: "0507-1361-6307",
    placeId: "1553235970",
    tag: "정자동의 미국식 브런치와 저녁",
    way: "정자역 5번 출구에서 걸어서 4분",
    parking: "동양 정자 파라곤 지하주차장에 대세요. 2시간 지원합니다.",
    waiting: "매장 앞 대기 명단에 적어 두면 차례에 전화를 드려요.",
    hours: {
      open: "10:00",
      close: "20:00",
      lastOrder: "19:30",
      rest: { from: "15:30", to: "17:00", lastOrder: "15:00" },
      closedDays: [2],
    },
    party: { min: 25, max: 35 },
    good: ["저녁 8시까지", "유모차를 가지고 들어올 수 있어요", "여럿이 앉기 좋은 넓은 자리"],
    know: ["화요일은 쉬어요.", "오후 3시 30분부터 5시까지는 브레이크타임이에요."],
  },
  {
    id: "yeouido",
    no: 39,
    name: "여의도점",
    short: "여의도",
    en: "Yeouido",
    since: 2024,
    region: "서울특별시",
    locality: "영등포구",
    street: "국제금융로 39",
    detail: "판매시설동 1층 124~5호 (브라이튼 여의도)",
    lat: 37.5245608,
    lng: 126.9300798,
    phone: "0507-1455-6337",
    placeId: "1453950283",
    tag: "여의도의 미국식 브런치와 저녁",
    way: "여의나루역 4번 출구에서 걸어서 7분",
    parking:
      "4만원 넘게 드시면 1시간, 7만원 넘게 드시면 2시간 지원합니다. 건물 뒤 오피스텔 · 판매시설동 전용 지하 1층에만 대 주세요.",
    waiting:
      "매장 앞 테이블링 기기로 접수하세요. 오전 9시 50분부터 받고, 일행이 모두 와야 들어갈 수 있어요. 알림을 받고 5분 안에 오지 않으면 자동으로 취소됩니다.",
    hours: { open: "10:00", close: "21:00", lastOrder: "20:30", rest: null, closedDays: [] },
    party: { min: 25, max: 35 },
    good: ["밤 9시까지, 브레이크타임 없음", "휠체어로 들어오고 앉을 수 있어요", "여럿이 앉는 단체석"],
    know: [
      "일행이 모두 와야 자리로 안내해요. 알림을 받고 5분 안에 오지 않으면 대기가 취소돼요.",
      "주차는 4만원 넘게 드시면 1시간, 7만원 넘게 드시면 2시간이에요.",
    ],
  },
];

/* ── 시간 계산 ───────────────────────────────────────────── */

export const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
};

/** "16:30" → "오후 4시 30분" */
export const sayTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const half = h < 12 ? "오전" : "오후";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${half} ${h12}시${m ? ` ${m}분` : ""}`;
};

export type Now = { day: number; min: number; ymd: string };

/** 보는 사람의 시계가 어디에 맞춰져 있든 한국 시간으로 계산한다. */
export const kstNow = (at: Date = new Date()): Now => {
  const k = new Date(at.getTime() + 9 * 60 * 60 * 1000);
  return { day: k.getUTCDay(), min: k.getUTCHours() * 60 + k.getUTCMinutes(), ymd: k.toISOString().slice(0, 10) };
};

/** 대관 · 공사처럼 그날만 다른 영업. 관리자 화면에서 넣는다. */
export type SpecialDay = {
  id: string;
  branch: BranchId;
  date: string; // YYYY-MM-DD
  closed: boolean;
  close: string; // 일찍 닫는 시각. 비우면 평소대로
  lastOrder: string;
  note: string;
};

export type Status = {
  kind: "open" | "last" | "rest" | "before" | "after" | "off";
  /** 한 줄 요약: "영업 중" */
  label: string;
  /** 다음에 알아야 할 시각: "주문은 오후 4시까지" */
  next: string;
  note?: string;
};

const opensNext = (b: Branch, from: number): string => {
  for (let i = 1; i <= 7; i++) {
    const d = (from + i) % 7;
    if (!b.hours.closedDays.includes(d)) {
      return `${i === 1 ? "내일" : `${DAY_NAMES[d]}요일`} ${sayTime(b.hours.open)}에 열어요`;
    }
  }
  return "";
};

export const statusOf = (b: Branch, now: Now, specials: SpecialDay[] = []): Status => {
  const h = b.hours;
  const sp = specials.find((s) => s.branch === b.id && s.date === now.ymd);
  const note = sp?.note || undefined;
  if (sp?.closed) return { kind: "off", label: "오늘은 쉬어요", next: opensNext(b, now.day), note };
  if (!sp && h.closedDays.includes(now.day)) {
    return { kind: "off", label: `${DAY_NAMES[now.day]}요일은 쉬어요`, next: opensNext(b, now.day) };
  }
  const close = sp?.close || h.close;
  const lastOrder = sp?.lastOrder || (sp?.close ? "" : h.lastOrder);
  const rest = h.rest && toMin(h.rest.from) < toMin(close) ? h.rest : null;
  const { min } = now;
  if (min < toMin(h.open)) return { kind: "before", label: "준비 중", next: `${sayTime(h.open)}에 열어요`, note };
  if (min >= toMin(close)) return { kind: "after", label: "오늘은 끝", next: opensNext(b, now.day), note };
  if (rest && min >= toMin(rest.from) && min < toMin(rest.to)) {
    return { kind: "rest", label: "브레이크타임", next: `${sayTime(rest.to)}에 다시 열어요`, note };
  }
  const orderBy = rest && min < toMin(rest.from) ? rest.lastOrder : lastOrder;
  const until = rest && min < toMin(rest.from) ? rest.from : close;
  if (orderBy && min >= toMin(orderBy)) {
    return { kind: "last", label: "주문 마감", next: `자리는 ${sayTime(until)}까지`, note };
  }
  return { kind: "open", label: "영업 중", next: `주문은 ${sayTime(orderBy || until)}까지`, note };
};

/** "매일 10:00–16:30" / "화요일 휴무 · 10:00–20:00" 같은 고정 안내 */
export const hoursLine = (b: Branch) => {
  const h = b.hours;
  const off = h.closedDays.map((d) => DAY_NAMES[d]).join("·");
  return `${off ? `${off}요일 휴무` : "매일"} ${h.open}–${h.close}`;
};

export const fullAddress = (b: Branch) => `${b.region} ${b.locality} ${b.street}, ${b.detail}`;

export const naverPlace = (b: Branch) => `https://map.naver.com/p/entry/place/${b.placeId}`;
export const naverRoute = (b: Branch) =>
  `https://map.naver.com/p/directions/-/${b.lng},${b.lat},${encodeURIComponent(`리스카페 ${b.short}`)},${b.placeId},PLACE_POI/-/transit`;
export const kakaoRoute = (b: Branch) =>
  `https://map.kakao.com/link/to/${encodeURIComponent(`리스카페 ${b.name}`)},${b.lat},${b.lng}`;
export const telHref = (b: Branch) => `tel:${b.phone.replace(/-/g, "")}`;
