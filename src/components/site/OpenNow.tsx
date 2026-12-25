"use client";

import Link from "next/link";
import { branches as defaults, hoursLine, sayTime, statusOf, type Branch, type SpecialDay, type Status } from "@/lib/shop";
import { useNow } from "@/lib/store";

/** 상태를 이 가게 말투로: 열었으면 YES, 아니면 NO. 쉬는 시간이면 언제 돌아오는지. */
export const shoutOf = (b: Branch, s: Status) => {
  if (s.kind === "open") return "YES.";
  if (s.kind === "before") return "NOT YET.";
  if (s.kind === "rest" && b.hours.rest) return `BACK AT ${Number(b.hours.rest.to.slice(0, 2)) % 12 || 12}.`;
  return "NO.";
};

export const lineOf = (s: Status) =>
  s.kind === "off" || s.kind === "last" ? `${s.label}. ${s.next}` : s.kind === "rest" ? `브레이크타임. ${s.next}` : s.next;

export default function OpenNow({ branches = defaults, specials = [], title = "지금 열었나요?" }: { branches?: Branch[]; specials?: SpecialDay[]; title?: string }) {
  const now = useNow();
  return (
    <section className="front" aria-labelledby="open-now">
      <h2 id="open-now">{title}</h2>
      <ul className={`doors-${branches.length}`}>
        {branches.map((b) => {
          const s = now && statusOf(b, now, specials);
          return (
            <li key={b.id}>
              <Link href={`/${b.id}`} className={`door is-${s?.kind ?? "wait"}`}>
                <span className="door-no" aria-hidden="true">{b.no}</span>
                <span className="door-name">{b.name}</span>
                <strong className="door-shout" lang={s ? "en" : undefined}>
                  {s ? shoutOf(b, s) : `${b.hours.open}–${b.hours.close}`}
                </strong>
                <span className="door-line">{s ? s.note || lineOf(s) : `${hoursLine(b)} · 주문은 ${sayTime(b.hours.lastOrder)}까지`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
