import type { Metadata } from "next";
import { preload } from "react-dom";
import Bottomless from "@/components/site/Bottomless";
import Hero, { type Talk } from "@/components/site/Hero";
import House from "@/components/site/House";
import JsonLd from "@/components/site/JsonLd";
import MenuBoard from "@/components/site/MenuBoard";
import OpenNow from "@/components/site/OpenNow";
import Party from "@/components/site/Party";
import StayIn from "@/components/site/StayIn";
import Storefronts from "@/components/site/Storefronts";
import Story from "@/components/site/Story";
import YesNo from "@/components/site/YesNo";
import { getShop } from "@/lib/dataLive";
import { won } from "@/lib/dishes";
import { commonFaq } from "@/lib/faq";
import { faqLd, pageMeta, restaurantLd } from "@/lib/seo";
import { sayTime } from "@/lib/shop";

export const metadata: Metadata = pageMeta({
  path: "/",
  title: "리스카페 Lees Cafe | 판교 · 정자 · 여의도 미국식 브런치",
  description: "클램 차우더, 라자냐, 프렌치 토스트와 무제한 커피. 브런치부터 저녁까지, 전 지점 콜키지 프리.",
  image: "/og/home.jpg",
  imageAlt: "브런치 접시가 놓인 리스카페 대리석 카운터",
});

export default async function Home() {
  preload("/photo/marble.webp", { as: "image" }); // 첫 화면 바탕
  const { branches, dishes, days } = await getShop();
  const shown = dishes.filter((d) => !d.hidden);
  const dish = (id: string) => dishes.find((d) => d.id === id)!;
  const priced = (id: string, text: string) => `${text} ${dish(id).ko} ${won(dish(id).price)}원.`;
  const talk = (id: string, photo: string, q: string, a: string, ko: string): Talk => ({
    id,
    photo,
    q,
    a,
    no: a.startsWith("NO"),
    ko,
    name: dish(id).ko,
    href: `/menu#${id}`,
  });
  const day: Talk[] = [
    talk("clam-chowder", "clam-chowder", "More bread?", "YES.", priced("clam-chowder", "마늘빵은 무제한.")),
    talk("orange-juice", "orange-juice", "Fresh?", "YES.", priced("orange-juice", "매일 아침에 짜서 내려요.")),
    talk("french-toast", "french-toast-1", "Sweet tooth?", "YES.", priced("french-toast", "과일 듬뿍, 리코타 크림.")),
    talk("lasagna", "lasagna", "Pilates?", "NO.", priced("lasagna", "라자냐는 못 참죠.")),
    talk("drip-coffee", "drip-coffee", "One cup?", "NO.", priced("drip-coffee", "따뜻하면 무제한.")),
  ];
  const night: Talk[] = [
    talk("roast-chicken", "roast-chicken", "Juicy?", "YES.", priced("roast-chicken", "오븐에 촉촉하게 구운 닭 반 마리.")),
    talk("red-wine", "red-wine", "Corkage?", "NO.", "와인은 들고 오세요. 테이블당 한 병 콜키지 프리."),
    talk("wagyu-steak", "wagyu-steak", "Small?", "NO.", priced("wagyu-steak", "호방한 250그램.")),
    talk("cioppino", "cioppino", "Crab?", "YES.", priced("cioppino", "안면도 꽃게가 들어간 토마토 해물탕.")),
    talk("beer", "beer", "Cheers?", "YES.", priced("beer", "하이네켄과 페로니가 있어요.")),
  ];
  const [, jeongja, yeouido] = branches;
  const faq = commonFaq(branches);
  return (
    <>
      <JsonLd data={[...branches.map((b) => restaurantLd(b, shown, days)), faqLd(faq)]} />
      <Hero
        day={day}
        night={night}
        dayLine={`${sayTime(yeouido.hours.open)}에 문을 열어요. 따뜻한 커피는 무제한이에요.`}
        nightLine={`정자점은 ${sayTime(jeongja.hours.close)}, 여의도점은 ${sayTime(yeouido.hours.close)}까지 저녁을 차려요.`}
      />
      <OpenNow branches={branches} specials={days} />
      <MenuBoard dishes={shown.filter((d) => d.group === "main")} total={shown.length} />
      <House dishes={shown.filter((d) => d.group === "house")} />
      <Bottomless price={dish("drip-coffee").price} />
      <Storefronts branches={branches} dishes={shown} />
      <StayIn />
      <Party branches={branches} />
      <Story />
      <YesNo title="오시기 전에 많이 물어보세요" items={faq} />
    </>
  );
}
