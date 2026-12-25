"use client";

import { useEffect, useRef, useState } from "react";
import { won } from "@/lib/dishes";
import { saveCups } from "./CoffeeBill";
import PlateImg from "./PlateImg";

/* 컵을 아래부터 4 · 3 · 2 · 1로 쌓는다. */
const ROWS = [4, 3, 2, 1];
const SPOTS = ROWS.flatMap((n, row) => Array.from({ length: n }, (_, i) => ({ row, x: i - (n - 1) / 2 })));

const lineFor = (n: number, price: string) => {
  if (n === 1) return `한 잔에 ${price}원. 여기까지는 다른 집과 같아요.`;
  if (n < 5) return `${n}잔째, 그대로 ${price}원.`;
  if (n < SPOTS.length) return `${n}잔째, 아직도 ${price}원. 오늘 잠은 괜찮으세요?`;
  return `${n}잔 탑 완성. 그래도 ${price}원.`;
};

export default function Bottomless({ price }: { price: number }) {
  const [n, setN] = useState(1);
  const poured = useRef(1); // 화면이 다시 그려지기 전에 또 눌러도 한 잔도 빠지지 않게
  const tower = useRef<HTMLDivElement>(null);
  const full = n >= SPOTS.length;

  const setCups = (v: number) => {
    poured.current = v;
    setN(v);
  };

  /* 화면에 들어오면 첫 줄 네 잔까지는 저절로 따른다. 누르지 않아도 '무제한'이 보이게. */
  useEffect(() => {
    const el = tower.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 0;
    const step = () => {
      if (poured.current >= 4) return;
      setCups(still ? 4 : poured.current + 1);
      t = window.setTimeout(step, 420);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(step, still ? 0 : 500);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  const pour = () => {
    if (poured.current >= SPOTS.length) {
      setCups(1);
      return;
    }
    setCups(poured.current + 1);
    saveCups(poured.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* 새 컵이 앉는 순간 탑이 살짝 흔들린다 */
    tower.current?.animate([{ transform: "none" }, { transform: "rotate(.7deg)" }, { transform: "rotate(-.6deg)" }, { transform: "rotate(.25deg)" }, { transform: "none" }], { duration: 420, delay: 300 });
  };

  return (
    <section className="cups" aria-labelledby="cups-title">
      <div className="cups-text">
        <h2 id="cups-title">
          <span className="cups-shout" lang="en">
            One cup? <b>We don’t do that here.</b>
          </span>
          <small>따뜻한 드립 커피는 무제한</small>
        </h2>
        <p className="cups-line" aria-live="polite">{lineFor(n, won(price))}</p>
        <button type="button" className="btn btn-dark" onClick={pour} data-hop data-hop-small>
          {full ? "다 마셨어요" : "한 잔 더 주세요"}
        </button>
        <ul className="cups-notes">
          <li>아이스 커피는 한 번 리필돼요.</li>
          <li>디카페인으로 바꾸는 것도 무료예요.</li>
          <li>클램 차우더를 시키면 마늘빵도 무제한이에요.</li>
        </ul>
      </div>
      <span className="cups-count" aria-hidden="true" lang="en" key={n}>
        {n}
      </span>
      <div className="tower" ref={tower} aria-hidden="true">
        {SPOTS.slice(0, n).map((s, i) => (
          <span key={i} className="cup" style={{ "--row": s.row, "--x": s.x, zIndex: 10 - s.row } as React.CSSProperties}>
            <PlateImg slug="drip-coffee" alt="" sizes="(max-width: 760px) 30vw, 190px" />
          </span>
        ))}
      </div>
    </section>
  );
}
