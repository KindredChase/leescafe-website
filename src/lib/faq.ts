import { DAY_NAMES, sayTime, type Branch } from "./shop";

export type Faq = { q: string; yes: boolean; a: string };

const closeLine = (bs: Branch[]) => bs.map((b) => `${b.name}은 ${sayTime(b.hours.close)}까지`).join(", ");

/** 첫 화면: 어느 지점이든 같은 답 */
export const commonFaq = (branches: Branch[]): Faq[] => [
  { q: "예약할 수 있나요?", yes: false, a: "식사 예약은 받지 않고 오신 차례대로 안내해요. 판교점과 정자점은 매장 앞 명단에, 여의도점은 테이블링 기기에 접수해 주세요. 저녁에 한 지점을 통째로 쓰는 대관은 따로 받습니다." },
  { q: "저녁에도 하나요?", yes: true, a: `${closeLine(branches.filter((b) => b.id !== "pangyo"))} 저녁을 드실 수 있어요. ${closeLine(branches.filter((b) => b.id === "pangyo"))}예요.` },
  { q: "와인을 가져가면 콜키지를 받나요?", yes: false, a: "모든 지점이 콜키지 프리예요. 테이블마다 한 병까지, 와인 · 스파클링 · 샴페인을 요일과 시간에 상관없이 가져오세요. 귀한 와인은 코르크가 상하지 않게 직접 여실 수 있도록 오프너를 드려요." },
  { q: "포장이나 배달도 되나요?", yes: true, a: "모든 지점에서 포장할 수 있고, 쿠팡이츠와 배달의민족으로 배달합니다. 파스타는 조리하지 않은 상태로도 포장해 드려요." },
  { q: "주차할 수 있나요?", yes: true, a: branches.map((b) => `${b.name}: ${b.parking}`).join(" ") },
  { q: "한 사람이 메뉴를 하나씩 시켜야 하나요?", yes: true, a: "여덟 살 이상이면 1인 1메뉴로 부탁드려요. 양이 넉넉하니 남은 음식은 포장해서 내일 식사로 드세요. 디저트 토스트는 1인 1메뉴에 들어가지 않아요." },
  { q: "아기의자가 있나요?", yes: false, a: "아직 준비되어 있지 않아요. 유모차는 정자점에 가지고 들어올 수 있고, 판교점은 자리가 좁아 어려워요." },
  { q: "공휴일에도 문을 여나요?", yes: true, a: `공휴일에도 평소처럼 영업해요. ${branches.filter((b) => b.hours.closedDays.length).map((b) => `${b.name}만 매주 ${b.hours.closedDays.map((d) => DAY_NAMES[d]).join("·")}요일에 쉽니다.`).join(" ")}` },
];

/** 지점 쪽: 그 지점의 사정 */
export const branchFaq = (b: Branch): Faq[] => {
  const h = b.hours;
  const list: Faq[] = [
    { q: `${b.name}은 예약할 수 있나요?`, yes: false, a: `식사 예약은 받지 않고 오신 차례대로 안내해요. ${b.waiting}` },
    { q: "주차할 수 있나요?", yes: true, a: b.parking },
    h.rest
      ? { q: "브레이크타임이 있나요?", yes: true, a: `${sayTime(h.rest.from)}부터 ${sayTime(h.rest.to)}까지 쉬어요. 쉬기 전 마지막 주문은 ${sayTime(h.rest.lastOrder)}입니다.` }
      : { q: "브레이크타임이 있나요?", yes: false, a: `문을 여는 ${sayTime(h.open)}부터 ${sayTime(h.close)}까지 쉬지 않아요. 마지막 주문은 ${sayTime(h.lastOrder)}입니다.` },
    { q: "와인을 가져가면 콜키지를 받나요?", yes: false, a: "테이블마다 한 병까지 콜키지 프리예요. 와인 · 스파클링 · 샴페인 모두 괜찮고, 붐비는 시간에는 1시간 20분 동안 머무실 수 있어요." },
    b.id === "pangyo"
      ? { q: "유모차를 가지고 들어갈 수 있나요?", yes: false, a: "자리가 좁아 어려워요. 아기의자도 준비되어 있지 않아요. 유모차와 함께라면 정자점을 추천해요." }
      : b.id === "jeongja"
        ? { q: "유모차를 가지고 들어갈 수 있나요?", yes: true, a: "자리가 넓어 유모차를 가지고 들어올 수 있어요. 아기의자는 아직 준비되어 있지 않아요." }
        : { q: "휠체어로 들어갈 수 있나요?", yes: true, a: "휠체어로 들어오고 앉을 수 있는 자리와 화장실, 주차구역이 있어요. 아기의자는 아직 준비되어 있지 않아요." },
    b.id === "pangyo"
      ? { q: "강아지와 함께 갈 수 있나요?", yes: false, a: "테라스를 포함해 반려동물과 함께 식사할 수 없어요." }
      : { q: "여럿이 가도 앉을 수 있나요?", yes: true, a: `일행이 모두 와야 자리로 안내해요. 저녁에 ${b.party.min}명에서 ${b.party.max}명이 모인다면 통째로 빌리는 대관도 있어요.` },
    { q: "포장이나 배달도 되나요?", yes: true, a: "매장에서 포장할 수 있고, 쿠팡이츠와 배달의민족으로 배달합니다. 파스타는 조리하지 않은 상태로도 포장해 드려요." },
  ];
  return list;
};

/** 대관 쪽 */
export const partyFaq = (branches: Branch[]): Faq[] => {
  const small = branches.reduce((a, b) => (b.party.min < a.party.min ? b : a));
  return [
    { q: "인원과 시간을 아직 못 정했는데 물어봐도 되나요?", yes: true, a: "괜찮아요. 비어 있는 날짜부터 코스 고르기, 예약 확정까지 담당자가 하나씩 도와드려요." },
    { q: "점심에도 빌릴 수 있나요?", yes: false, a: "대관은 모든 지점이 저녁에만 받아요. 판교점은 오후 6시부터 시작해서 2시간 30분 동안 쓰실 수 있어요." },
    { q: "코스를 고를 수 있나요?", yes: true, a: "세 가지 코스 가운데 모임에 맞는 것을 고르세요. 판교점은 가운데 놓고 함께 나눠 먹는 코스예요." },
    { q: "알레르기가 있는 사람도 괜찮나요?", yes: true, a: "미리 알려 주시면 메뉴를 바꾸거나 조정해 드려요." },
    { q: "전화로 문의할 수 있나요?", yes: false, a: "대관 문의는 인스타그램 DM으로만 받아요. 지점, 날짜, 시간, 인원을 함께 보내 주시면 빨라요." },
    { q: "네 명도 예약할 수 있나요?", yes: false, a: `식사 예약은 받지 않고 오신 차례대로 안내해요. 대관은 ${small.name}이 ${small.party.min}명부터예요.` },
  ];
};
