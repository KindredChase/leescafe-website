import Link from "next/link";
import type { Branch } from "@/lib/shop";
import Photo from "./Photo";

export default function Party({ branches }: { branches: Branch[] }) {
  return (
    <section className="party" id="space" aria-labelledby="party-title">
      <div className="party-text">
        <h2 id="party-title">
          <span lang="en">
            <span className="nb">Whole place?</span> <b>Yes.</b>
          </span>
          <small>저녁에 한 지점을 통째로, 리스카페 대관</small>
        </h2>
        <ul>
          {branches.map((b) => (
            <li key={b.id}>
              <span>{b.name}</span>
              <b>
                {b.party.min}–{b.party.max}
                <i>명</i>
              </b>
            </li>
          ))}
        </ul>
        <p>세 가지 코스 가운데 모임에 맞는 것을 고르세요. 인원과 시간이 아직 정해지지 않았어도 괜찮아요.</p>
        <Link href="/party" className="btn btn-butter" data-hop data-hop-small>대관 알아보기</Link>
      </div>
      <div className="party-photo">
        <Photo name="yeouido-night" alt="연말 장식을 달고 전등을 켠 저녁의 여의도점" sizes="(max-width: 760px) 100vw, 50vw" />
      </div>
    </section>
  );
}
