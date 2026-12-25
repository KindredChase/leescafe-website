"use client";

import { useMemo, useState } from "react";
import { DAY_NAMES, INSTAGRAM_DM, sayTime, type Branch, type BranchId } from "@/lib/shop";
import { copyNow } from "@/lib/copy";
import type { Dish } from "@/lib/dishes";
import { useAsked, useNow } from "@/lib/store";
import PlateImg from "./PlateImg";
import Shout from "./Shout";

const TIMES = ["17:00", "17:30", "18:00", "18:30", "19:00"];
const sayDate = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일(${DAY_NAMES[new Date(`${ymd}T00:00:00Z`).getUTCDay()]})`;
};

/** 사람 수만큼 접시가 놓이는 긴 상. 고른 것은 그대로 문의 글이 된다. */
export default function PartyPlan({ branches, dishes }: { branches: Branch[]; dishes: Pick<Dish, "photo" | "at">[] }) {
  /* 고르기 전에는 지점 쪽에서 들고 온 지점(/party?at=pangyo), 그것도 없으면 여의도점 */
  const at = useAsked("at");
  const [picked, setPicked] = useState<BranchId | null>(null);
  const b = branches.find((x) => x.id === (picked ?? at)) ?? branches[branches.length - 1];
  const { id } = b;
  const { min, max } = b.party;
  const [wanted, setPeople] = useState(0);
  const people = Math.min(max, Math.max(min, wanted));
  const [date, setDate] = useState("");
  const [asking, setTime] = useState("");
  const times = TIMES.filter((t) => id !== "pangyo" || t >= "18:00");
  const time = times.includes(asking) ? asking : "";
  const [said, setSaid] = useState("");
  const today = useNow()?.ymd ?? "";

  const plates = useMemo(() => dishes.filter((d) => d.photo && d.at.includes(id)).map((d) => d.photo!), [dishes, id]);
  const cols = Math.ceil(people / 2);
  const text = [
    "안녕하세요, 리스카페 대관을 문의드려요.",
    `지점: ${b.name}`,
    `날짜: ${date ? sayDate(date) : "아직 정하지 않았어요"}`,
    `시간: ${time ? sayTime(time) : "아직 정하지 않았어요"}`,
    `인원: ${people}명`,
  ].join("\n");

  const copy = () =>
    setSaid(copyNow(text) ? "문의 글을 복사했어요. 열린 대화창에 붙여 넣어 보내세요." : "글을 복사하지 못했어요. 위의 글을 길게 눌러 복사해 주세요.");

  return (
    <>
      <section className="pp" aria-labelledby="pp-title">
        <div className="pp-wall">
          <div className="house-lamps" aria-hidden="true">
            <i className="lamp" />
            <i className="lamp" />
            <i className="lamp" />
          </div>
          <div className="pp-words">
            <Shout q="Whole place?" a="YES." />
            <h1 id="pp-title">리스카페 대관</h1>
            <p>
              저녁에 한 지점을 통째로 빌려 드려요. <span className="nb">몇 분이 모이나요?</span>
            </p>
          </div>
          <div className="pp-pick">
            <div role="radiogroup" aria-label="지점" className="pp-branch">
              {branches.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={x.id === id} onClick={() => setPicked(x.id)}>
                  <b lang="en">{x.no}</b>
                  {x.short}
                  <small>
                    {x.party.min}–{x.party.max}명
                  </small>
                </button>
              ))}
            </div>
            <div className="pp-count">
              <button type="button" onClick={() => setPeople(Math.max(min, people - 1))} aria-label="한 사람 줄이기">
                −
              </button>
              <label>
                <output>
                  {people}
                  <i>명</i>
                </output>
                <input type="range" min={min} max={max} value={people} onChange={(e) => setPeople(Number(e.target.value))} aria-label="모이는 인원" style={{ "--fill": (people - min) / (max - min) } as React.CSSProperties} />
              </label>
              <button type="button" onClick={() => setPeople(Math.min(max, people + 1))} aria-label="한 사람 늘리기">
                +
              </button>
            </div>
          </div>
        </div>
        <div className="pp-table" style={{ "--cols": cols } as React.CSSProperties} aria-hidden="true">
          <ul key={id}>
            {Array.from({ length: people }, (_, i) => (
              <li key={i} style={{ "--i": i % 12 } as React.CSSProperties}>
                <PlateImg slug={plates[(i * 5) % plates.length]} alt="" sizes="150px" eager />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="dm" aria-labelledby="dm-title">
        <div className="dm-form">
          <h2 id="dm-title">언제 모이나요?</h2>
          <p>아직 정하지 않았으면 비워 두세요. 비어 있는 날짜부터 함께 맞춰 드려요.</p>
          <div className="dm-row">
            <label>
              날짜
              <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} data-empty={date ? undefined : ""} />
            </label>
            <label>
              시작하는 시간
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                <option value="">아직 몰라요</option>
                {times.map((t) => (
                  <option key={t} value={t}>
                    {sayTime(t)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="dm-chat">
          <p className="dm-bubble">{text}</p>
          <a href={INSTAGRAM_DM} target="_blank" rel="noopener" className="btn" onClick={copy}>
            인스타그램 DM으로 보내기
          </a>
          <p className="dm-said" role="status">
            {said || "단추를 누르면 이 글이 복사되고 @leesfamouscafe 대화창이 열려요."}
          </p>
        </div>
      </section>
    </>
  );
}
