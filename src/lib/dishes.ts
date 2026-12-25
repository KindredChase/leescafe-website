/**
 * 메뉴의 정본. 이름 · 번호 · 말투는 매장 메뉴판과 네이버 플레이스에 사장님이 적은 그대로 따른다.
 * 관리자 화면에서 저장한 값(가격 · 설명 · 품절 등)은 `dataLive.ts`에서 이 위에 덮인다.
 */
import type { BranchId } from "./shop";

export type DishGroup = "main" | "house" | "side" | "dessert" | "coffee" | "juice" | "ade" | "glass";

export type Dish = {
  id: string;
  group: DishGroup;
  no?: number; // 메뉴판 번호
  en: string;
  ko: string;
  price: number;
  desc: string;
  /** 메뉴판의 '→' 뒤에 붙는 말 */
  tip?: string;
  at: BranchId[];
  /** public/dish/<photo>-480.webp, -960.webp */
  photo?: string;
  /** 사진이 두 장인 메뉴(프렌치 토스트 1 · 2) */
  photo2?: string;
  /** 파는 달 [시작, 끝]. 없으면 일 년 내내 */
  season?: [number, number];
  soldOut?: boolean;
  hidden?: boolean;
};

const ALL: BranchId[] = ["pangyo", "jeongja", "yeouido"];
const JY: BranchId[] = ["jeongja", "yeouido"];

export const dishes: Dish[] = [
  {
    id: "clam-chowder", group: "main", no: 1, en: "Homemade Clam Chowder", ko: "홈메이드 클램 차우더", price: 16800, at: ALL, photo: "clam-chowder",
    desc: "신선한 생합으로 매일 끓이는 진한 조개크림수프와 마늘빵.",
    tip: "차우더를 시키면 마늘빵은 무제한 리필. 일찍 떨어지는 메뉴예요.",
  },
  {
    id: "chop-salad", group: "main", no: 2, en: "Lees Chop Salad", ko: "이가네 찹 샐러드", price: 21900, at: ALL, photo: "chop-salad",
    desc: "푸짐한 이가네 식당 시그니처 샐러드, 이탈리안 오일 드레싱.",
  },
  {
    id: "cobb-salad", group: "main", no: 3, en: "Best Cobb Salad", ko: "아메리칸 치킨 콥 샐러드", price: 22900, at: ALL, photo: "cobb-salad",
    desc: "미국식 특제 치킨 콥 샐러드와 홈메이드 콥 드레싱.",
  },
  {
    id: "taco-salad", group: "main", no: 4, en: "Mexican Shrimp Taco Salad", ko: "멕시칸 타코 볼", price: 24800, at: ALL, photo: "taco-salad",
    desc: "푸짐한 토핑과 그릴 새우, 마늘밥을 담은 멕시칸 치폴레 스타일 샐러드.",
    tip: "고수 러버는 고수 무료 추가!",
  },
  {
    id: "meatball", group: "main", no: 5, en: "Lees Meatball", ko: "이가네 홈메이드 토마토 미트볼", price: 25900, at: ALL, photo: "meatball", photo2: "meatball-b",
    desc: "매일 신선한 고기를 갈아 빚은 큼직한 미트볼. 홈메이드 코울슬로가 같이 나와요.",
    tip: "브런치 감자 · 마늘밥 · 마늘면 중 하나를 고르세요. 판교점은 마늘밥과 마늘면.",
  },
  {
    id: "lasagna", group: "main", no: 6, en: "Café Lasagna", ko: "카페 리코타 라자냐", price: 25900, at: ALL, photo: "lasagna",
    desc: "직접 쑨 리코타에 치즈 세 가지를 더해 구운 포슬포슬한 가정식 라자냐.",
  },
  {
    id: "garlic-noodle", group: "main", no: 7, en: "The Garlic Noodle", ko: "더 갈릭 누들", price: 24900, at: ALL, photo: "garlic-noodle",
    desc: "탱글탱글 갑오징어 듬뿍! 얼큰한 이가네만의 국물 파스타.",
  },
  {
    id: "vodka-macaroni", group: "main", no: 8, en: "Shrimp Vodka Macaroni", ko: "쉬림프 보드카 마카로니", price: 24900, at: ALL, photo: "vodka-macaroni",
    desc: "그릴 갈릭 버터 새우와 보드카 로제소스 마카로니 파스타.",
    tip: "이름은 보드카, 알코올은 0%",
  },
  {
    id: "french-toast", group: "main", no: 9, en: "Lees French Toast", ko: "이가네 프렌치 토스트", price: 25300, at: ALL, photo: "french-toast-1", photo2: "french-toast-2",
    desc: "1) 신선한 과일과 리코타 크림, 토스트 3장. 2) 베이컨, 소시지, 감자, 달걀 프라이, 토스트 2장.",
    tip: "둘 중 하나를 고르세요. 판교점에는 첫 번째만 있어요.",
  },

  {
    id: "roast-chicken", group: "house", en: "Lees Chicken", ko: "이가네 로스트 치킨", price: 27500, at: JY, photo: "roast-chicken",
    desc: "오븐에 촉촉하게 구운 닭 반 마리와 특제 아시안 소스. 마늘밥과 으깬 감자가 같이 나와요.",
  },
  {
    id: "wagyu-steak", group: "house", en: "Lees Steak", ko: "이가네 와규 스테이크", price: 39800, at: JY, photo: "wagyu-steak",
    desc: "호방한 250그램. 미국산 와규 BMS 9 골드등급에 크림 스피니치, 으깬 감자, 허브 머스타드, 토마토 샐러드.",
    tip: "기본 굽기는 미디움과 미디움 레어 사이",
  },
  {
    id: "cioppino", group: "house", en: "Cioppino", ko: "치오피노", price: 38900, at: JY, photo: "cioppino",
    desc: "안면도 꽃게, 관자, 새우, 갑오징어, 백합이 들어간 푸짐한 미국식 토마토 해물탕.",
    tip: "마늘면을 추가해서 드셔 보세요!",
  },

  { id: "lees-potato", group: "side", en: "Lees Potato", ko: "브런치 감자", price: 3900, at: JY, photo: "lees-potato", desc: "라드유와 버터에 볶아 감칠맛 끝내주는 바삭 포슬 감자볶음." },
  { id: "mashed-potato", group: "side", en: "Mashed Potato", ko: "으깬 감자", price: 3900, at: JY, photo: "mashed-potato", desc: "고소한 생크림과 버터를 넣은 크리미한 리스만의 으깬 감자." },
  { id: "garlic-rice", group: "side", en: "Garlic Rice", ko: "마늘밥", price: 3900, at: JY, photo: "garlic-rice", desc: "마늘을 듬뿍 볶아 넣어 지어낸 엄청난 마늘밥." },
  { id: "garlic-bread", group: "side", en: "Garlic Bread", ko: "마늘빵", price: 2900, at: JY, photo: "garlic-bread", desc: "직접 쳐서 만든 마늘 버터를 듬뿍 발라 구운 바삭한 올드스쿨 마늘빵." },
  { id: "coleslaw", group: "side", en: "Coleslaw", ko: "코울슬로", price: 2900, at: JY, photo: "coleslaw", desc: "미국식 김치. 리스카페 홈메이드 코울슬로가 제일임에 자부합니다." },
  { id: "garlic-pasta", group: "side", en: "Garlic Pasta", ko: "마늘면", price: 5900, at: JY, photo: "garlic-pasta", desc: "강렬한 마늘, 버터 듬뿍 볶은 면. 치오피노, 미트볼과 찰떡궁합." },
  { id: "french-fries", group: "side", en: "French Fries", ko: "프렌치 프라이", price: 7900, at: JY, photo: "french-fries", desc: "리스카페는 얇은 감자튀김을 좋아합니다." },

  {
    id: "dessert-toast", group: "dessert", en: "Dessert French Toast", ko: "이가네 디저트 토스트", price: 17900, at: JY, photo: "french-toast-3",
    desc: "신선한 과일, 프리미엄 바닐라 아이스크림, 기라델리 초코소스, 휩, 메이플시럽, 토스트 2장.",
    tip: "오후 2시부터 5시 사이에만. 1인 1메뉴에는 들어가지 않아요.",
  },
  {
    id: "dessert-combo", group: "dessert", en: "Coffee Combo", ko: "커피 콤보", price: 21900, at: JY, photo: "drip-coffee",
    desc: "디저트 토스트와 커피 두 잔.",
    tip: "오후 2시부터 5시 사이에만",
  },

  {
    id: "drip-coffee", group: "coffee", en: "Black Coffee, Bottomless!", ko: "무제한 드립 커피", price: 5000, at: ALL, photo: "drip-coffee",
    desc: "미국식 커피의 그 맛! 따뜻한 커피는 무제한이에요.",
    tip: "디카페인으로 무료 변경",
  },
  {
    id: "iced-coffee", group: "coffee", en: "Iced Drip Coffee", ko: "아이스 드립 커피", price: 5000, at: ALL, photo: "iced-coffee",
    desc: "이가네 드립 커피를 차갑게. 리필도 한 번!",
  },
  {
    id: "matcha-latte", group: "coffee", en: "Lees Matcha", ko: "아이스 말차 라떼", price: 6000, at: ALL, photo: "matcha-latte",
    desc: "국내산 말차로 만든 진한 이가네 아이스 말차 라떼.",
  },

  { id: "orange-juice", group: "juice", en: "Orange Juice", ko: "착즙 오렌지 주스", price: 7000, at: ALL, photo: "orange-juice", desc: "매일 아침마다 착즙해서 내려요." },
  { id: "grapefruit-juice", group: "juice", en: "Grapefruit Juice", ko: "착즙 자몽 주스", price: 7000, at: ALL, photo: "grapefruit-juice", desc: "매일 아침마다 착즙해서 내려요." },
  { id: "mango-juice", group: "juice", en: "Mango Juice", ko: "망고 주스", price: 8000, at: ALL, photo: "mango-juice", desc: "직접 갈아 만든 끝내주는 망고 주스." },
  { id: "watermelon-juice", group: "juice", en: "Watermelon Juice", ko: "계절 수박 주스", price: 8000, at: ALL, photo: "watermelon-juice", desc: "열심히 씨를 발라 갈아 만든 여름 한정.", tip: "6월부터 9월까지", season: [6, 9] },

  { id: "lemonade", group: "ade", en: "Classic Lemonade", ko: "클래식 레몬 에이드", price: 8000, at: ALL, photo: "lemonade", desc: "직접 절인 레몬으로 만든 올드스쿨 레몬 에이드." },
  { id: "blueberry-ade", group: "ade", en: "Blueberry Ade", ko: "블루베리 에이드", price: 8000, at: ALL, photo: "blueberry-ade", desc: "직접 갈아 만든 퓨레를 넣은 홈메이드 에이드." },
  { id: "raspberry-ade", group: "ade", en: "Raspberry Ade", ko: "라즈베리 에이드", price: 8000, at: ALL, photo: "raspberry-ade", desc: "직접 갈아 만든 퓨레를 넣은 홈메이드 에이드." },
  { id: "tangerine-ade", group: "ade", en: "Tangerine Ade", ko: "감귤 에이드", price: 8000, at: ["pangyo"], desc: "판교점에만 있는 에이드." },

  { id: "red-wine", group: "glass", en: "House Red", ko: "하우스 글라스 레드와인", price: 10000, at: ALL, photo: "red-wine", desc: "남아공 에세이. 까베르네 쇼비뇽 또는 쉬라즈. 섭섭하지 않게 따라 드려요." },
  { id: "white-wine", group: "glass", en: "House White", ko: "하우스 글라스 화이트와인", price: 10000, at: ALL, photo: "white-wine", desc: "남아공 에세이 슈냉블랑. 섭섭하지 않게 따라 드려요." },
  { id: "beer", group: "glass", en: "House Beer", ko: "하우스 비어", price: 10000, at: ALL, photo: "beer", desc: "하이네켄과 페로니 병맥주." },
  { id: "soda", group: "glass", en: "Soda", ko: "소다", price: 3000, at: ALL, desc: "코카콜라 · 코카콜라 제로 · 스프라이트 · 스프라이트 제로 · 닥터페퍼 제로 · 진저에일." },
];

export const groupInfo: Record<DishGroup, { en: string; ko: string }> = {
  main: { en: "Come hungry", ko: "번호로 시키는 아홉 접시" },
  house: { en: "House Specialty!", ko: "올데이 특선메뉴" },
  side: { en: "American banchan", ko: "미국식 반찬 추가" },
  dessert: { en: "Dessert French Toast!", ko: "오후 2시에 열리는 디저트" },
  coffee: { en: "Black Coffee Bottomless!", ko: "커피와 말차" },
  juice: { en: "Fresh Squeezed!", ko: "홈메이드 주스" },
  ade: { en: "Fresh Homemade!", ko: "홈메이드 에이드" },
  glass: { en: "House Glass", ko: "와인 · 맥주 · 소다" },
};

export const origin = [
  ["쌀 · 닭", "국내산"],
  ["소고기", "미국"],
  ["돼지고기", "캐나다"],
  ["새우 · 갑오징어", "베트남"],
  ["생합", "중국"],
] as const;

/** 철이 아니면 다시 만날 달, 지금 팔면 null (한국 날짜 기준) */
export const offSeason = (d: Dish, at = new Date()): number | null => {
  if (!d.season) return null;
  const month = new Date(at.getTime() + 9 * 60 * 60 * 1000).getUTCMonth() + 1;
  const [from, to] = d.season;
  return month >= from && month <= to ? null : from;
};

export const won = (n: number) => n.toLocaleString("ko-KR");

/** 가운뎃점이 줄 맨 앞에 오지 않게 앞말에 붙인다. 화면에 그릴 때만 쓴다. */
export const dots = (s: string) => s.replaceAll(" · ", "\u00a0· ");
