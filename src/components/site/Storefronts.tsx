import Link from "next/link";
import { hoursLine, naverRoute, sayTime, telHref, type Branch, type BranchId } from "@/lib/shop";
import type { Dish } from "@/lib/dishes";
import Compare from "./Compare";
import HoursBar from "./HoursBar";
import Photo from "./Photo";

export const frontPhoto: Record<BranchId, { name: string; alt: string }> = {
  pangyo: { name: "pangyo-terrace", alt: "초록 파라솔과 나무 테이블이 놓인 판교점 테라스" },
  jeongja: { name: "jeongja-in", alt: "유리문 너머로 동그란 전등이 켜진 정자점" },
  yeouido: { name: "yeouido-bar", alt: "레몬과 오렌지를 가득 담아 둔 여의도점 대리석 바" },
};

/** 가게 앞면을 그대로 세 채. 차양 · 유리 · 문 앞 안내판. */
export default function Storefronts({ branches, dishes }: { branches: Branch[]; dishes: Dish[] }) {
  return (
    <section className="towns" id="locations" aria-labelledby="towns-title">
      <header className="towns-head">
        <h2 id="towns-title">여기에도 리스, 저기에도 리스!</h2>
        <p>
          오전 11시 전이나 오후 12시 30분이 지나면 덜 기다려요. 두 분 이하이고 바 자리도 괜찮으시면 더 빨리 들어올 수 있어요.
        </p>
      </header>
      <ul className="shops">
        {branches.map((b) => (
          <li key={b.id} className="shop">
            <div className="shop-front">
              <span className="shop-awning" aria-hidden="true" lang="en">
                <span>Lees</span> • <b>{b.no}</b> • <span>Lees</span> • <b>{b.no}</b> • <span>Lees</span>
              </span>
              <Link href={`/${b.id}`}>
                <Photo {...frontPhoto[b.id]} sizes="(max-width: 760px) 100vw, 33vw" />
              </Link>
            </div>
            <div className="shop-board">
              <h3>
                <Link href={`/${b.id}`}>{b.name}</Link> <span>{b.since}년부터</span>
              </h3>
              <HoursBar branch={b} />
              <p className="shop-hours">
                {hoursLine(b)}. <span className="nb">마지막 주문 {sayTime(b.hours.lastOrder)}.</span>
              </p>
              <p className="shop-way">
                <span className="nb">{b.locality} {b.street},</span> <span className="nb">{b.detail}</span>
                <br />
                {b.way}
              </p>
              <ul className="shop-good">
                {b.good.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
              <p className="shop-links">
                <a href={naverRoute(b)} target="_blank" rel="noopener">길찾기</a>
                <a href={telHref(b)}>전화 {b.phone}</a>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Compare branches={branches} dishes={dishes} />
    </section>
  );
}
