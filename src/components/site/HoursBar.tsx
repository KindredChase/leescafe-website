"use client";

import { sayTime, toMin, type Branch } from "@/lib/shop";
import { useNow } from "@/lib/store";

const FROM = 10 * 60;
const TO = 21 * 60;
const at = (m: number) => `${((Math.min(Math.max(m, FROM), TO) - FROM) / (TO - FROM)) * 100}%`;
const TICKS = [10, 12, 14, 16, 18, 20];

/** 세 지점이 같은 눈금(오전 10시~밤 9시)을 써서 나란히 견줄 수 있다. */
export default function HoursBar({ branch }: { branch: Branch }) {
  const now = useNow();
  const { open, close, rest, closedDays } = branch.hours;
  const segs = rest ? [[open, rest.from], [rest.to, close]] : [[open, close]];
  const off = now && closedDays.includes(now.day);
  const showNow = now && !off && now.min >= FROM && now.min <= TO;
  /* 지금 표시가 시각 글씨를 가리면, 가려진 쪽을 비우고 반대쪽에 적는다 */
  const labels = ([a, b]: string[]) => {
    const [from, to] = [toMin(a), toMin(b)];
    if (!showNow || now.min < from || now.min > to) return [a, b];
    if (to - now.min < 85) return [b, ""];
    if (now.min - from < 85) return ["", b];
    return [a, b];
  };
  const say = segs.map(([a, b]) => `${sayTime(a)}부터 ${sayTime(b)}까지`).join(", ");
  return (
    <div className={`hours${off ? " is-off" : ""}`} role="img" aria-label={`영업시간: ${say}`}>
      <div className="hours-track">
        {segs.map(([a, b]) => (
          <span key={a} className="hours-on" style={{ left: at(toMin(a)), right: `calc(100% - ${at(toMin(b))})` }}>
            {labels([a, b]).map((t, i) => (
              <b key={i}>{t === b && i === 0 ? `–${b}` : t}</b>
            ))}
          </span>
        ))}
        {showNow && <i className="hours-now" style={{ left: at(now.min) }} />}
      </div>
      <div className="hours-ticks">
        {TICKS.map((t) => (
          <span key={t} style={{ left: at(t * 60) }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
