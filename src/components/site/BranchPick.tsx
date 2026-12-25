"use client";

import { useEffect } from "react";
import { statusOf, type Branch, type BranchId, type SpecialDay } from "@/lib/shop";
import { asked, useNow, useStored, write } from "@/lib/store";
import { lineOf, shoutOf } from "./OpenNow";

type Pick = BranchId | "all";
const KEY = "lees-branch";

/** 지점을 고르면 그 지점에서 파는 메뉴만 남는다. 고른 지점은 다음에 와도 그대로다. */
export default function BranchPick({ branches, counts, days }: { branches: Branch[]; counts: Record<Pick, number>; days: SpecialDay[] }) {
  const saved = useStored(KEY);
  const b = branches.find((x) => x.id === saved);
  const pick: Pick = b?.id ?? "all";
  const now = useNow();
  const s = b && now && statusOf(b, now, days);

  /* 지점 쪽에서 건너왔으면(/menu?at=pangyo) 그 지점부터 */
  useEffect(() => {
    const at = asked("at");
    if (at && branches.some((x) => x.id === at)) write(KEY, at);
  }, [branches]);

  /* 실제로 가리는 일은 CSS가 한다: html[data-branch] */
  useEffect(() => {
    const { dataset } = document.documentElement;
    dataset.branch = pick;
    return () => {
      delete dataset.branch;
    };
  }, [pick]);

  return (
    <div className="pick">
      <div role="radiogroup" aria-label="어느 지점의 메뉴를 볼까요?" className="pick-row">
        <button type="button" role="radio" aria-checked={pick === "all"} onClick={() => write(KEY, "all")}>
          <b lang="en">All</b> 세 지점
        </button>
        {branches.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={pick === x.id} onClick={() => write(KEY, x.id)}>
            <b lang="en">{x.no}</b> {x.short}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {b ? (
          <>
            {b.name}에서는 {counts[b.id]}가지를 팔아요.
            {s && (
              <>
                {" "}
                지금 열었나요? <strong lang="en">{shoutOf(b, s)}</strong> {lineOf(s)}.
              </>
            )}
          </>
        ) : (
          <>모두 {counts.all}가지예요. 지점을 고르면 거기서 파는 것만 보여 드려요.</>
        )}
      </p>
    </div>
  );
}
