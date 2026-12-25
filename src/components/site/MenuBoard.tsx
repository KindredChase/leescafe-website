import Link from "next/link";
import { won, type Dish } from "@/lib/dishes";
import PlateImg from "./PlateImg";

/** 매장 메뉴판을 그대로 펼치고, 접시만 종이 밖으로 튀어나오게 한다. */
export default function MenuBoard({ dishes, total }: { dishes: Dish[]; total: number }) {
  return (
    <section className="table" id="menu" aria-labelledby="menu-title">
      <div className="paper">
        <header className="paper-head">
          <h2 id="menu-title">
            <span lang="en">
              <span className="nb">Come hungry,</span> <span className="nb">leave happy.</span>
            </span>
            <small>리스카페 메뉴 아홉 접시</small>
          </h2>
          <p>양은 넉넉해요. 남으면 포장해서 내일 또 드세요.</p>
        </header>
        <ol className="nine">
          {dishes.map((d) => (
            <li key={d.id}>
              <Link href={`/menu#${d.id}`} data-hop>
                <span className="nine-plate" data-drop>
                  <span data-hop-body>
                    <PlateImg slug={d.photo!} alt="" sizes="(max-width: 760px) 50vw, 380px" />
                  </span>
                </span>
                <span className="nine-text">
                  <span className="nine-en" lang="en">
                    <b>{d.no}.</b> {d.en}
                  </span>
                  <span className="nine-ko">
                    {d.ko} <em>{won(d.price)}원</em>
                  </span>
                  <span className="nine-desc">{d.desc}</span>
                  {d.soldOut && <span className="nine-tip">→ 오늘은 다 떨어졌어요</span>}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="paper-foot">
          <Link href="/menu" className="btn" data-hop data-hop-small>
            메뉴판 전체 보기
          </Link>
          <span>반찬, 디저트, 음료까지 {total}가지</span>
        </p>
      </div>
    </section>
  );
}
