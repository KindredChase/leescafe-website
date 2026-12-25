"use client";

import { DAY_NAMES, sayTime, statusOf, type Branch, type SpecialDay } from "@/lib/shop";
import { useNow } from "@/lib/store";
import { lineOf, shoutOf } from "./OpenNow";
import Shout from "./Shout";

const dayLine = (d: SpecialDay) => {
  const [, m, day] = d.date.split("-").map(Number);
  const w = DAY_NAMES[new Date(`${d.date}T00:00:00Z`).getUTCDay()];
  const what = d.closed ? "쉬어요" : d.close ? `${sayTime(d.close)}에 닫아요` : "영업시간이 달라요";
  return `${m}월 ${day}일(${w})은 ${what}`;
};

/** 지점 첫 화면: 묻고, 그 자리에서 답한다. */
export default function BranchNow({ branch, days }: { branch: Branch; days: SpecialDay[] }) {
  const now = useNow();
  const s = now && statusOf(branch, now, days);
  const soon = now ? days.filter((d) => d.branch === branch.id && d.date > now.ymd).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3) : [];
  const a = s ? shoutOf(branch, s) : " ";
  return (
    <div className="bn" aria-live="polite">
      <Shout key={a} q="Open now?" a={a} />
      <p className="bn-line">{s ? `${lineOf(s)}.` : " "}</p>
      {s?.note && <p className="bn-note">{s.note}</p>}
      {soon.length > 0 && (
        <ul className="bn-soon">
          {soon.map((d) => (
            <li key={d.id}>
              {dayLine(d)}.{d.note && ` ${d.note}`}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
