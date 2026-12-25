import type { Metadata } from "next";
import Link from "next/link";
import BranchNow from "./BranchNow";
import CopyButton from "./CopyButton";
import HoursBar from "./HoursBar";
import JsonLd from "./JsonLd";
import OpenNow from "./OpenNow";
import Photo from "./Photo";
import PlateImg from "./PlateImg";
import YesNo from "./YesNo";
import { getShop } from "@/lib/dataLive";
import { won } from "@/lib/dishes";
import { branchFaq } from "@/lib/faq";
import { crumbLd, faqLd, pageMeta, restaurantLd } from "@/lib/seo";
import { fullAddress, hoursLine, kakaoRoute, naverRoute, sayTime, telHref, type BranchId } from "@/lib/shop";

type Pic = { name: string; alt: string };
/** 지점마다 다른 사진 두 장과, 상에 올릴 세 접시 */
const SCENE: Record<BranchId, { front: Pic; more: Pic; shout: [string, string]; eat: string[]; title: string }> = {
  pangyo: {
    front: { name: "pangyo-rain", alt: "비 온 뒤, 초록 파라솔을 펼친 리스카페 판교점 앞" },
    more: { name: "pangyo-front", alt: "나무 테이블과 손글씨 메뉴판이 나와 있는 판교점 테라스" },
    shout: ["Brunch?", "YES."],
    eat: ["clam-chowder", "french-toast", "lasagna"],
    title: "백현동 카페거리 브런치",
  },
  jeongja: {
    front: { name: "jeongja-snow", alt: "눈 내리는 날, 초록 차양에 210이라고 적힌 리스카페 정자점" },
    more: { name: "jeongja-hall", alt: "동그란 전등 아래 긴 바와 테이블이 놓인 정자점 안" },
    shout: ["Dinner?", "ALSO YES!"],
    eat: ["roast-chicken", "wagyu-steak", "cioppino"],
    title: "정자동 브런치와 저녁",
  },
  yeouido: {
    front: { name: "yeouido-day", alt: "레몬과 오렌지를 가득 담아 둔 리스카페 여의도점 대리석 바" },
    more: { name: "yeouido-night", alt: "연말 장식을 달고 전등을 켠 저녁의 여의도점" },
    shout: ["Dinner?", "ALSO YES!"],
    eat: ["cioppino", "wagyu-steak", "dessert-toast"],
    title: "여의도 브런치와 저녁",
  },
};

/* 지점 쪽은 [branch] 같은 동적 경로로 묶지 않는다. 관리자에서 저장해 다시 그릴 때 404가 되는 일이 있었다(Next 16.2). */
const find = async (id: BranchId) => {
  const shop = await getShop();
  return { ...shop, b: shop.branches.find((x) => x.id === id)! };
};

export async function branchMeta(id: BranchId): Promise<Metadata> {
  const { b } = await find(id);
  return pageMeta({
    path: `/${b.id}`,
    title: `리스카페 ${b.name} | ${SCENE[b.id].title}`,
    description: `${b.way}. ${hoursLine(b)}, 마지막 주문 ${sayTime(b.hours.lastOrder)}. 콜키지 프리, 주차 지원.`,
    image: `/og/${b.id}.jpg`,
    imageAlt: SCENE[b.id].front.alt,
  });
}

export default async function BranchPage({ id }: { id: BranchId }) {
  const { b, branches, dishes, days } = await find(id);
  const { front, more, shout, eat } = SCENE[b.id];
  const here = dishes.filter((d) => !d.hidden && d.at.includes(b.id));
  const plates = eat.flatMap((id) => here.find((d) => d.id === id) ?? []);
  const faq = branchFaq(b);

  return (
    <>
      <JsonLd data={[restaurantLd(b, here, days), faqLd(faq), crumbLd([[`리스카페 ${b.name}`, `/${b.id}`]])]} />

      <section className="bfront" aria-labelledby="b-name">
        <div className="bwall">
          <i className="lamp" aria-hidden="true" />
          <h1 id="b-name">
            <span className="b-no" lang="en" aria-hidden="true">{b.no}</span>
            <span>
              리스카페 {b.name}
              <small>{b.tag}</small>
            </span>
          </h1>
          <BranchNow branch={b} days={days} />
          <HoursBar branch={b} />
          <p className="b-hours">
            {hoursLine(b)}. <span className="nb">마지막 주문 {sayTime(b.hours.lastOrder)}.</span>
          </p>
          <p className="b-act">
            <a className="btn" href={naverRoute(b)} target="_blank" rel="noopener">길찾기</a>
            <a className="btn btn-dark" href={telHref(b)}>전화하기</a>
          </p>
        </div>
        <div className="bphoto">
          <Photo {...front} sizes="(max-width: 860px) 100vw, 50vw" eager />
        </div>
      </section>

      <section className="yesbut">
        <div>
          <h2>
            <span lang="en">Yes.</span>
            <small>{b.name}이라서 좋은 것</small>
          </h2>
          <ul>
            {b.good.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
        <div className="but">
          <h2>
            <span lang="en">But…</span>
            <small>알고 오시면 좋은 것</small>
          </h2>
          <ul>
            {b.know.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="come" aria-labelledby="come-title">
        <div className="come-photo">
          <Photo {...more} sizes="(max-width: 860px) 100vw, 44vw" />
        </div>
        <div className="come-text">
          <h2 id="come-title">{b.name} 오시는 길</h2>
          <dl>
            <div>
              <dt>길</dt>
              <dd>
                {b.way}.
                <br />
                <span className="nb">{b.region} {b.locality}</span> <span className="nb">{b.street},</span> <span className="nb">{b.detail}</span>
                <span className="come-links">
                  <a href={naverRoute(b)} target="_blank" rel="noopener">네이버 지도</a>
                  <a href={kakaoRoute(b)} target="_blank" rel="noopener">카카오맵</a>
                  <CopyButton text={`리스카페 ${b.name} ${fullAddress(b)}`}>주소 복사</CopyButton>
                </span>
              </dd>
            </div>
            <div>
              <dt>주차</dt>
              <dd>{b.parking}</dd>
            </div>
            <div>
              <dt>기다리기</dt>
              <dd>{b.waiting} 오전 11시 전이나 오후 12시 30분이 지나면 덜 기다려요.</dd>
            </div>
            <div>
              <dt>전화</dt>
              <dd>
                <a href={telHref(b)}>{b.phone}</a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="eat" aria-labelledby="eat-title">
        <h2 id="eat-title">
          <span lang="en">
            {shout[0]} <b>{shout[1]}</b>
          </span>
          <small>{b.name}에서 먹을 수 있는 {here.length}가지</small>
        </h2>
        <ul>
          {plates.map((d) => (
            <li key={d.id}>
              <Link href={`/menu?at=${b.id}#${d.id}`} data-hop>
                <span className="eat-plate" data-drop>
                  <span data-hop-body>
                    <PlateImg slug={d.photo!} alt="" sizes="(max-width: 860px) 80vw, 32vw" />
                  </span>
                </span>
                <span className="eat-ko">
                  {d.ko} <em>{won(d.price)}원</em>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href={`/menu?at=${b.id}`} className="btn" data-hop data-hop-small>
            {b.name} 메뉴판 보기
          </Link>
        </p>
      </section>

      <YesNo title={`${b.name}에 대해 많이 물어보세요`} items={faq} />

      <section className="b-party" aria-labelledby="b-party-title">
        <h2 id="b-party-title">
          <span lang="en">
            {b.party.min}–{b.party.max}
          </span>
          <small>명이 모이는 저녁이라면, {b.name}을 통째로 빌려 드려요</small>
        </h2>
        <Link href={`/party?at=${b.id}`} className="btn btn-butter" data-hop data-hop-small>
          대관 알아보기
        </Link>
      </section>
      <OpenNow branches={branches.filter((x) => x.id !== b.id)} specials={days} title="다른 지점은 지금 열었나요?" />
    </>
  );
}
