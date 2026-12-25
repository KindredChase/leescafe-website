import Link from "next/link";
import { won, type Dish } from "@/lib/dishes";
import PlateImg from "./PlateImg";

export default function House({ dishes }: { dishes: Dish[] }) {
  return (
    <section className="house" aria-labelledby="house-title">
      <div className="house-lamps" aria-hidden="true">
        <i className="lamp" />
        <i className="lamp" />
        <i className="lamp" />
      </div>
      <header className="notch">
        <h2 id="house-title">
          <span lang="en">House Specialty!</span>
          <small>정자점과 여의도점의 올데이 특선메뉴</small>
        </h2>
      </header>
      <ul className="three">
        {dishes.map((d) => (
          <li key={d.id}>
            <Link href={`/menu#${d.id}`} data-hop>
              <span className="three-plate" data-drop>
                <span data-hop-body>
                  <PlateImg slug={d.photo!} alt="" sizes="(max-width: 760px) 88vw, 40vw" />
                </span>
              </span>
              <span className="three-en" lang="en">{d.en}</span>
              <span className="three-ko">
                {d.ko} <em>{won(d.price)}원</em>
              </span>
              <span className="three-desc">{d.desc}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="cork">
        <span className="cork-glass" data-hop data-drop aria-hidden="true">
          <span data-hop-body>
            <PlateImg slug="red-wine" alt="" sizes="140px" />
          </span>
        </span>
        <div>
          <p className="qa" lang="en">
            Corkage? <b className="no">NO.</b>
          </p>
          <p className="cork-ko">와인은 들고 오세요. 콜키지를 받지 않아요.</p>
          <p>
            테이블마다 한 병까지, 모든 지점에서 요일과 시간을 가리지 않습니다. 와인&nbsp;· 스파클링&nbsp;· 샴페인 모두 괜찮아요. 오후 2시에서 4시 사이에 오시면 가장 여유로워요.
          </p>
        </div>
      </div>
    </section>
  );
}
