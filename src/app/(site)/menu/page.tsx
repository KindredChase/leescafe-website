import type { Metadata } from "next";
import { preload } from "react-dom";
import BranchPick from "@/components/site/BranchPick";
import JsonLd from "@/components/site/JsonLd";
import Jump, { type Stop } from "@/components/site/Jump";
import PlateImg from "@/components/site/PlateImg";
import Tray from "@/components/site/Tray";
import { getShop } from "@/lib/dataLive";
import { dots, offSeason, origin, won, type Dish } from "@/lib/dishes";
import { menuLd, pageMeta, crumbLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { dishes } = await getShop();
  const p = (id: string) => won(dishes.find((d) => d.id === id)!.price);
  return pageMeta({
    path: "/menu",
    title: "리스카페 메뉴와 가격 | 클램 차우더 · 라자냐 · 프렌치 토스트",
    description: `홈메이드 클램 차우더 ${p("clam-chowder")}원, 카페 리코타 라자냐 ${p("lasagna")}원. 판교 · 정자 · 여의도 지점별 메뉴와 가격.`,
    image: "/og/menu.jpg",
  });
}

const Add = ({ d }: { d: Dish }) =>
  offSeason(d) ? (
    <span className="sold">{offSeason(d)}월에 만나요</span>
  ) : d.soldOut ? (
    <span className="sold">오늘은 다 떨어졌어요</span>
  ) : (
    <button type="button" className="add" data-add={d.id} aria-label={`${d.ko} 담기`}>
      담기
    </button>
  );

const only = (d: Dish) => (d.at.length === 3 ? null : d.at.length === 1 ? "판교점에만" : "정자점 · 여의도점");

function Row({ d }: { d: Dish }) {
  return (
    <li id={d.id} className="dish" data-at={d.at.join(" ")}>
      <span className={d.id === "french-toast" ? "dish-pics two" : "dish-pics"}>
        <span data-hop>
          <span data-hop-body>
            <PlateImg slug={d.photo!} alt={d.ko} sizes="(max-width: 760px) 90vw, 460px" />
          </span>
        </span>
        {d.id === "french-toast" && d.photo2 && (
          <span data-hop>
            <span data-hop-body>
              <PlateImg slug={d.photo2} alt="베이컨과 달걀을 곁들인 프렌치 토스트" sizes="(max-width: 760px) 80vw, 400px" />
            </span>
          </span>
        )}
      </span>
      <div className="dish-text">
        <h3>
          <span lang="en">
            {d.no}. {d.en}
          </span>
          {d.ko}
        </h3>
        <p>{d.desc}</p>
        {d.tip && <p className="tip">→ {d.tip}</p>}
        <p className="dish-buy">
          <b>{won(d.price)}원</b>
          <Add d={d} />
        </p>
      </div>
    </li>
  );
}

function House({ d }: { d: Dish }) {
  return (
    <li id={d.id} className="dish hs" data-at={d.at.join(" ")}>
      <span className="hs-pic" data-hop>
        <span data-hop-body>
          <PlateImg slug={d.photo!} alt={d.ko} sizes="(max-width: 760px) 86vw, 420px" />
        </span>
      </span>
      <h3>
        <span lang="en">{d.en}</span>
        {d.ko}
      </h3>
      <p>{d.desc}</p>
      {d.tip && <p className="tip">→ {d.tip}</p>}
      <p className="dish-buy">
        <b>{won(d.price)}원</b>
        <Add d={d} />
      </p>
    </li>
  );
}

function Small({ d }: { d: Dish }) {
  return (
    <li id={d.id} className="dish sm" data-at={d.at.join(" ")}>
      <span className="sm-pic" data-hop data-hop-small>
        <span data-hop-body>
          <PlateImg slug={d.photo!} alt={d.ko} sizes="96px" />
        </span>
      </span>
      <div>
        <h3>
          {d.ko} <b>{won(d.price)}원</b>
        </h3>
        <p>{d.desc}</p>
      </div>
      <Add d={d} />
    </li>
  );
}

/** 음료는 선반에 세운다. 사진이 없는 것은 글자를 세운다. */
function Drink({ d }: { d: Dish }) {
  return (
    <li id={d.id} className={`dish dk${d.photo === "drip-coffee" ? " dk-cup" : d.photo ? "" : " dk-word"}`} data-at={d.at.join(" ")}>
      <span className="dk-pic" data-hop data-hop-small>
        <span data-hop-body>{d.photo ? <PlateImg slug={d.photo} alt={d.ko} sizes="150px" /> : <i lang="en">{d.en.split(" ")[0]}</i>}</span>
      </span>
      <div className="dk-tag">
        <h3>{d.ko}</h3>
        <p className="dish-buy">
          <b>{won(d.price)}원</b>
          <Add d={d} />
        </p>
        <p>
          {dots(d.desc)}
          {d.tip && ` ${d.tip}.`}
          {only(d) && !d.desc.includes("판교점") && ` ${only(d)}.`}
        </p>
      </div>
    </li>
  );
}

/** 상 가장자리에 먼저 나와 있는 접시 */
const SET: [string, string][] = [
  ["lasagna", "(max-width: 760px) 66vw, 31vw"],
  ["drip-coffee", "(max-width: 760px) 27vw, 10vw"],
  ["french-toast-1", "(max-width: 760px) 10vw, 28vw"],
  ["orange-juice", "(max-width: 760px) 10vw, 6vw"],
];

const STOPS: Stop[] = [
  { id: "g-main", label: "아홉 접시", at: "pangyo jeongja yeouido" },
  { id: "g-house", label: "특선", at: "jeongja yeouido" },
  { id: "g-side", label: "반찬", at: "jeongja yeouido" },
  { id: "g-drink", label: "음료", at: "pangyo jeongja yeouido" },
  { id: "g-dessert", label: "디저트", at: "jeongja yeouido" },
  { id: "g-notice", label: "안내 · 원산지", at: "pangyo jeongja yeouido" },
];

export default async function MenuPage() {
  preload("/photo/marble.webp", { as: "image" }); // 첫 화면 바탕
  const { branches, dishes, days } = await getShop();
  const shown = dishes.filter((d) => !d.hidden);
  const g = (...names: Dish["group"][]) => shown.filter((d) => names.includes(d.group));
  const get = (id: string) => shown.find((d) => d.id === id);
  const sum = (ids: string[]) => ids.reduce((a, id) => a + (get(id)?.price ?? 0), 0);
  const counts = {
    all: shown.length,
    pangyo: shown.filter((d) => d.at.includes("pangyo")).length,
    jeongja: shown.filter((d) => d.at.includes("jeongja")).length,
    yeouido: shown.filter((d) => d.at.includes("yeouido")).length,
  };
  const two = ["lasagna", "red-wine", "french-toast"];
  const three = ["wagyu-steak", "cioppino", "roast-chicken", "garlic-pasta"];
  const dessert = g("dessert");

  return (
    <div className="counter-page">
      <JsonLd data={[menuLd(shown), crumbLd([["메뉴판", "/menu"]])]} />
      <header className="menu-head">
        <div className="set" aria-hidden="true">
          {SET.map(([slug, sizes], i) => (
            <span key={slug} className={`set-${i + 1}`} data-hop>
              <span data-hop-body>
                <PlateImg slug={slug} alt="" sizes={sizes} eager />
              </span>
            </span>
          ))}
        </div>
        <h1>
          <span lang="en">Lees cafe</span>
          리스카페 메뉴판
        </h1>
        <BranchPick branches={branches} counts={counts} days={days} />
      </header>

      <div className="slips">
        <section aria-labelledby="slip-2">
          <h2 id="slip-2">둘이 처음이라면</h2>
          <p>따끈한 라자냐에 잔 가득 따른 와인 한 잔, 마무리는 달콤한 프렌치 토스트.</p>
          <button type="button" className="btn" data-add-set={two.join(",")} data-hop data-hop-small>
            이대로 차리기 {won(sum(two))}원
          </button>
        </section>
        <section aria-labelledby="slip-3" data-at="jeongja yeouido" className="dish">
          <h2 id="slip-3">저녁에 셋이라면</h2>
          <p>스테이크, 치오피노, 로스트 치킨을 놓치지 마세요. 치오피노에는 마늘면.</p>
          <button type="button" className="btn" data-add-set={three.join(",")} data-hop data-hop-small>
            이대로 차리기 {won(sum(three))}원
          </button>
        </section>
      </div>

      <Jump stops={STOPS} />

      <div className="paper board">
        <section className="board-main" aria-labelledby="g-main">
          <h2 id="g-main">번호로 시키는 아홉 접시</h2>
          <ol className="rows">
            {g("main").map((d) => (
              <Row key={d.id} d={d} />
            ))}
          </ol>
        </section>
        <div className="board-side">
          <section className="box dish" data-at="jeongja yeouido" aria-labelledby="g-house">
            <h2 id="g-house" className="notch-green">
              <span lang="en">House Specialty!</span>
              올데이 특선메뉴
            </h2>
            <ul>
              {g("house").map((d) => (
                <House key={d.id} d={d} />
              ))}
            </ul>
            <p className="box-at">정자점과 여의도점에서 만나요</p>
          </section>
          <section className="box dish" data-at="jeongja yeouido" aria-labelledby="g-side">
            <h2 id="g-side">미국식 반찬 추가</h2>
            <ul>
              {g("side").map((d) => (
                <Small key={d.id} d={d} />
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="paper board board-2">
        <section className="board-wide" aria-labelledby="g-drink">
          <h2 id="g-drink">
            <span lang="en">Bottomless coffee, fresh squeezed juice</span>
            커피는 무제한, 주스는 매일 아침 착즙
          </h2>
          <ul className="shelf">
            {g("coffee", "juice", "ade", "glass").map((d) => (
              <Drink key={d.id} d={d} />
            ))}
          </ul>
        </section>
        {dessert.length > 0 && (
          <section className="scoop dish" data-at="jeongja yeouido" aria-labelledby="g-dessert">
            <span className="scoop-pic" data-hop>
              <span data-hop-body>
                <PlateImg slug="french-toast-3" alt="아이스크림과 과일, 휩을 올린 디저트 토스트" sizes="(max-width: 760px) 84vw, 420px" />
              </span>
            </span>
            <div>
              <h2 id="g-dessert">
                <span lang="en">Dessert French Toast!</span>
              </h2>
              <p className="tip">오후 2시부터 5시 사이에만, 정자점과 여의도점에서</p>
              <ul>
                {dessert.map((d) => (
                  <li key={d.id} id={d.id}>
                    <h3>{d.ko}</h3>
                    <p>{d.desc}</p>
                    <p className="dish-buy">
                      <b>{won(d.price)}원</b>
                      <Add d={d} />
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <section className="box notice" aria-labelledby="g-notice">
          <h2 id="g-notice" lang="en">Notice!</h2>
          <ul>
            <li>여덟 살 이상이면 1인 1메뉴로 부탁드려요. 디저트 토스트는 세지 않아요.</li>
            <li>양이 넉넉하니 남은 음식은 포장해서 내일 식사로 드세요.</li>
            <li>알레르기가 있으면 주문하기 전에 서버에게 말씀해 주세요.</li>
            <li>붐비는 시간에는 1시간 20분 동안 머무실 수 있어요.</li>
            <li>모든 메뉴를 조리한 상태로도, 조리하지 않은 밀키트로도 팔아요.</li>
          </ul>
          <h3>원산지</h3>
          <dl>
            {origin.map(([what, from]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{from}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <Tray dishes={shown.filter((d) => !d.soldOut && !offSeason(d)).map((d) => ({ id: d.id, ko: d.ko, price: d.price, photo: d.photo, meal: d.group === "main" || d.group === "house" }))} />
    </div>
  );
}
