import type { Metadata } from "next";
import { preload } from "react-dom";
import JsonLd from "@/components/site/JsonLd";
import PartyPlan from "@/components/site/PartyPlan";
import Photo from "@/components/site/Photo";
import YesNo from "@/components/site/YesNo";
import { getShop } from "@/lib/dataLive";
import { partyFaq } from "@/lib/faq";
import { crumbLd, faqLd, pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { branches } = await getShop();
  const size = branches.map((b) => `${b.name} ${b.party.min}–${b.party.max}명`).join(", ");
  return pageMeta({
    path: "/party",
    title: "리스카페 대관 | 판교 · 정자 · 여의도 단체 모임",
    description: `저녁에 한 지점을 통째로 빌려 드려요. ${size}. 세 가지 코스.`,
    image: "/og/party.jpg",
  });
}

export default async function PartyPage() {
  preload("/photo/marble.webp", { as: "image" }); // 첫 화면 바탕
  const { branches, dishes } = await getShop();
  const faq = partyFaq(branches);
  return (
    <>
      <JsonLd data={[faqLd(faq), crumbLd([["대관", "/party"]])]} />
      <PartyPlan branches={branches} dishes={dishes.filter((d) => d.photo && !d.hidden && (d.group === "main" || d.group === "house")).map(({ photo, at }) => ({ photo, at }))} />
      <section className="pp-how" aria-labelledby="how-title">
        <div className="pp-how-photo">
          <Photo name="yeouido-night" alt="연말 장식을 달고 전등을 켠 저녁의 여의도점" sizes="(max-width: 860px) 100vw, 44vw" />
        </div>
        <div>
          <h2 id="how-title">이렇게 준비해 드려요</h2>
          <ol>
            <li>
              <b>문의</b> 인스타그램 DM으로 지점, 날짜, 시간, 인원을 보내 주세요.
            </li>
            <li>
              <b>코스</b> 세 가지 가운데 모임에 맞는 것을 고르세요. 알레르기가 있으면 메뉴를 조정해 드려요.
            </li>
            <li>
              <b>저녁</b> 다른 손님 없이 우리끼리. 판교점은 오후 6시부터 2시간 30분 동안이에요.
            </li>
          </ol>
        </div>
      </section>
      <YesNo title="대관하기 전에" items={faq} />
    </>
  );
}
