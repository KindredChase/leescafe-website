"use client";

import { kurly, popup } from "@/lib/news";
import { useNow } from "@/lib/store";
import Photo from "./Photo";

const md = (ymd: string) => `${Number(ymd.slice(5, 7))}월 ${Number(ymd.slice(8, 10))}일`;

export default function StayIn() {
  const now = useNow();
  const live = now && now.ymd >= popup.from && now.ymd <= popup.to;
  return (
    <section className="stay" aria-labelledby="stay-title">
      <div className="stay-photo">
        <Photo name="to-go-bag" alt="접시를 쌓아 둔 주방 앞에 놓인 Lees 종이봉투" sizes="(max-width: 760px) 100vw, 46vw" />
      </div>
      <div className="stay-text">
        <h2 id="stay-title">
          <span lang="en">
            <span className="nb">Staying in?</span> We are coming over.
          </span>
          <small>포장 · 배달 · 밀키트</small>
        </h2>
        <dl>
          <div>
            <dt>배달</dt>
            <dd>쿠팡이츠와 배달의민족에서 리스카페를 찾으세요. 세 지점 모두 배달해요.</dd>
          </div>
          <div>
            <dt>포장</dt>
            <dd>매장에서 바로 싸 드려요. 파스타는 조리하지 않은 상태로도 담아 드리니 집에서 따끈하게 완성하세요.</dd>
          </div>
          <div>
            <dt>밀키트</dt>
            <dd>
              마켓컬리에서 만나요.
              <span className="stay-kurly">
                {kurly.map((k) => (
                  <a key={k.href} href={k.href} target="_blank" rel="noopener">{k.name}</a>
                ))}
              </span>
            </dd>
          </div>
          {live && (
            <div className="stay-pop">
              <dt>{md(popup.to)}까지</dt>
              <dd>
                {popup.where}에서 {popup.what}이 열려요. {popup.how}이면 끝.
              </dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
