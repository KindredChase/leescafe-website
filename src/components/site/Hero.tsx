"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dishImg } from "@/lib/images";
import { setTime, useTime, type Time } from "@/lib/store";
import Shout from "./Shout";

export type Talk = { id: string; photo: string; q: string; a: string; no?: boolean; ko: string; name: string; href: string };

/** 접시마다 화면에서 차지하는 폭(vw): [넓은 화면, 휴대폰]. 알맞은 크기의 사진만 받게 한다. */
const WIDE: Record<Time, [number, number][]> = {
  day: [[27, 54], [8, 14], [29, 58], [28, 56], [19, 40]],
  night: [[28, 55], [9, 16], [29, 58], [26, 52], [8, 14]],
};

type Props = {
  /** 카운터에 오르는 접시. 왼쪽부터 */
  day: Talk[];
  night: Talk[];
  dayLine: string;
  nightLine: string;
};

const OPENING = {
  day: { q: "Brunch?", a: "Yes." },
  night: { q: "Dinner?", a: "ALSO YES!" },
};

type PlatesProps = { set: Talk[]; when: Time; picked?: string; onPick: (t: Talk, i: number) => void };

const Plates = ({ set, when, picked, onPick }: PlatesProps) => (
  <ul className={`plates only-${when}`}>
    {set.map((t, i) => (
      <li key={t.id} className={`plate p-${when}-${i + 1}`} style={{ "--d": `${120 + i * 110}ms`, "--d-out": `${i * 34}ms` } as React.CSSProperties}>
        <button type="button" className="plate-btn" onClick={() => onPick(t, i)} aria-label={`${t.name}. ${t.ko}`} aria-pressed={picked === t.id}>
          <span className="plate-in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...dishImg(t.photo)} alt={t.name} sizes={`(max-width: 760px) ${WIDE[when][i][1]}vw, ${WIDE[when][i][0]}vw`} loading="lazy" decoding="sync" draggable={false} />
          </span>
        </button>
      </li>
    ))}
  </ul>
);

export default function Hero({ day, night, dayLine, nightLine }: Props) {
  const time = useTime();
  const [talk, setTalk] = useState<Talk | null>(null);
  const [leaving, setLeaving] = useState(false);
  const counter = useRef<HTMLDivElement>(null);
  const cord = useRef<HTMLButtonElement>(null);

  /* 보이는 상의 사진은 바로, 반대쪽 상은 잠시 뒤에 미리 받아 둔다. 그래야 줄을 당겼을 때 접시가 비지 않는다. */
  useEffect(() => {
    if (!time) return;
    const load = (t: Time) => counter.current?.querySelectorAll<HTMLImageElement>(`.only-${t} img`).forEach((i) => (i.loading = "eager"));
    load(time);
    const later = window.setTimeout(() => load(time === "day" ? "night" : "day"), 2500);
    return () => window.clearTimeout(later);
  }, [time]);

  /* 접시 하나를 건드리면 상 전체가 들썩인다. 멀수록 늦게, 조금만. */
  const bump = (index: number) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const plates = [...(counter.current?.querySelectorAll<HTMLElement>(".plate") ?? [])].filter((p) => p.offsetParent);
    plates.forEach((p, i) => {
      const far = Math.abs(i - index);
      const up = far === 0 ? 58 : 26 / far;
      p.querySelector(".plate-in")?.animate(
        [
          { transform: "none", easing: "ease-in" },
          { transform: "scale(1.05,.92)", offset: 0.12, easing: "cubic-bezier(.2,.8,.4,1)" },
          { transform: `translateY(${-up}px) rotate(${(i % 2 ? 1 : -1) * (far ? 1.5 : 4)}deg)`, offset: 0.4, easing: "cubic-bezier(.6,0,.9,.5)" },
          { transform: "scale(1.04,.94)", offset: 0.66, easing: "cubic-bezier(.2,.8,.4,1)" },
          { transform: `translateY(${-up * 0.22}px)`, offset: 0.8, easing: "ease-in" },
          { transform: "none" },
        ],
        { duration: far ? 460 : 620, delay: far * 70, composite: "add" },
      );
    });
  };

  const say = (t: Talk, i: number) => {
    setTalk(t);
    bump(i);
  };

  const flip = () => {
    if (leaving || !time) return;
    const next: Time = time === "day" ? "night" : "day";
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLeaving(true);
    window.setTimeout(
      () => {
        setTime(next);
        setTalk(null);
        setLeaving(false);
      },
      still ? 0 : 340,
    );
  };

  /* 전등 줄: 누르거나, 잡아당기거나 */
  const drag = useRef<{ y: number; d: number } | null>(null);
  const pull = (d: number) => cord.current?.style.setProperty("--pull", `${d}px`);
  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    drag.current = { y: e.clientY, d: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    cord.current?.classList.add("is-held");
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const d = Math.max(0, Math.min(90, (e.clientY - drag.current.y) * 0.8));
    drag.current.d = d;
    pull(d);
  };
  const onUp = () => {
    if (!drag.current) return;
    const { d } = drag.current;
    drag.current = null;
    cord.current?.classList.remove("is-held");
    if (d < 6) {
      pull(34);
      window.setTimeout(() => pull(0), 130);
    } else pull(0);
    if (d < 6 || d > 26) flip();
  };

  const now = time ?? "day";
  return (
    <section className={`hero${leaving ? " is-leaving" : ""}`} aria-labelledby="hello">
      <div className="wall">
        <div className="lamps" aria-hidden="true">
          <i className="lamp l1" />
          <i className="lamp l2" />
          <i className="lamp l3" />
          <i className="lamp l4" />
        </div>
        <button
          ref={cord}
          type="button"
          className="cord"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              flip();
            }
          }}
          aria-label={now === "day" ? "저녁은? 전등 줄을 당겨 저녁 상 보기" : "낮에는? 전등 줄을 당겨 브런치 상 보기"}
        >
          <i className="lamp" aria-hidden="true" />
          <span className="cord-line" aria-hidden="true" />
          <span className="cord-tag" aria-hidden="true">
            <span className="only-day">저녁은?</span>
            <span className="only-night">낮에는?</span>
          </span>
        </button>

        <div className="hero-words" aria-live="polite">
          {talk ? (
            <Shout key={talk.id} q={talk.q} a={talk.a} no={talk.no} className="is-talk" />
          ) : (
            <>
              <Shout {...OPENING.day} className="only-day" />
              <Shout {...OPENING.night} className="only-night" />
            </>
          )}
          <p className="hero-line">
            {talk ? (
              <>
                {talk.ko}{" "}
                <Link href={talk.href} className="more">
                  메뉴판에서 보기
                </Link>
              </>
            ) : (
              <>
                <span className="only-day">{dayLine}</span>
                <span className="only-night">{nightLine}</span>
              </>
            )}
          </p>
        </div>
        <h1 id="hello">판교 · 정자 · 여의도의 미국식 브런치 식당, 리스카페</h1>
      </div>

      <div className="counter" ref={counter}>
        <Plates set={day} when="day" picked={talk?.id} onPick={say} />
        <Plates set={night} when="night" picked={talk?.id} onPick={say} />
      </div>
    </section>
  );
}
