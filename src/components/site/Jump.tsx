"use client";

import { useEffect, useRef, useState } from "react";

export type Stop = { id: string; label: string; at: string };

/** 긴 메뉴판에서 길을 잃지 않게. 지금 보고 있는 칸에 밑줄이 그어진다. */
export default function Jump({ stops }: { stops: Stop[] }) {
  const [here, setHere] = useState(stops[0].id);
  const row = useRef<HTMLUListElement>(null);

  /* 화면 위에서 3분의 1 선을 마지막으로 지난 칸. 넓은 화면에서 나란히 놓인 칸은 방금 누른 쪽을 고른다. */
  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const passed = stops
        .flatMap(({ id }) => {
          const el = document.getElementById(id);
          return el?.getClientRects().length ? [{ id, top: el.getBoundingClientRect().top }] : []; // 고른 지점에 없는 칸은 뺀다
        })
        .filter((s) => s.top <= innerHeight / 3);
      const last = Math.max(...passed.map((s) => s.top));
      const row = passed.filter((s) => s.top > last - 60);
      setHere((row.find((s) => `#${s.id}` === location.hash) ?? row[0] ?? stops[0]).id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(look);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
    };
  }, [stops]);

  useEffect(() => {
    const ul = row.current;
    const li = ul?.querySelector<HTMLElement>("[aria-current]");
    if (ul && li) ul.scrollTo({ left: li.offsetLeft - ul.clientWidth / 2 + li.clientWidth / 2, behavior: "smooth" });
  }, [here]);

  return (
    <nav className="jump" aria-label="메뉴판에서 바로 가기">
      <ul ref={row}>
        {stops.map((s) => (
          <li key={s.id} className="dish" data-at={s.at}>
            <a href={`#${s.id}`} aria-current={here === s.id ? "true" : undefined}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
