"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { won } from "@/lib/dishes";
import { dishImg } from "@/lib/images";
import { SITE } from "@/lib/shop";
import { asked, read, useStored, write } from "@/lib/store";
import { hop } from "./Motion";

export type TrayDish = { id: string; ko: string; price: number; photo?: string; meal: boolean };
type Picked = Record<string, number>;
const KEY = "lees-tray";

const encode = (p: Picked) => Object.entries(p).map(([id, n]) => (n > 1 ? `${id}.${n}` : id)).join(",");
const decode = (s: string | null, known: Map<string, unknown>): Picked => {
  const out: Picked = {};
  for (const part of (s ?? "").split(",")) {
    const [id, n] = part.split(".");
    if (known.has(id)) out[id] = Math.min(20, Math.max(1, Number(n) || 1));
  }
  return out;
};

/** 상 차리기. 담으면 접시가 아래 상에 떨어지고, 합계와 한 사람 몫이 나온다. 주문은 매장에서 한다. */
export default function Tray({ dishes }: { dishes: TrayDish[] }) {
  const byId = useMemo(() => new Map(dishes.map((d) => [d.id, d])), [dishes]);
  const saved = useStored(KEY);
  const picked = useMemo(() => decode(saved, byId), [saved, byId]);
  const [people, setPeople] = useState(2);
  const [said, setSaid] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLButtonElement>(null);
  const open = () => {
    if (!dialog.current?.open) dialog.current?.showModal();
    title.current?.focus();
  };

  /* 친구가 보낸 상(/menu?t=…)이면 그대로 펼쳐 보인다 */
  useEffect(() => {
    const shared = encode(decode(asked("t"), byId));
    if (!shared) return;
    write(KEY, shared);
    history.replaceState(history.state, "", location.pathname); // 고친 뒤 새로 고쳐도 처음 받은 상으로 돌아가지 않게
    open();
  }, [byId]);

  /* 메뉴판의 '담기' 단추에 몇 개 담았는지 적는다 */
  useEffect(() => {
    document.querySelectorAll<HTMLElement>("[data-add]").forEach((el) => {
      const n = picked[el.dataset.add!] ?? 0;
      if (n) el.dataset.n = String(n);
      else delete el.dataset.n;
    });
  }, [picked]);

  /* 늘 저장된 값에서 시작한다. 빠르게 여러 번 눌러도 빠지지 않는다. */
  const change = useCallback(
    (ids: string[], by: number) => {
      const next = decode(read(KEY), byId);
      for (const id of ids) {
        const n = Math.min(20, (next[id] ?? 0) + by);
        if (n > 0) next[id] = n;
        else delete next[id];
      }
      write(KEY, encode(next));
    },
    [byId],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-add], [data-add-set]");
      if (!el) return;
      change(el.dataset.addSet ? el.dataset.addSet.split(",").filter((id) => byId.has(id)) : [el.dataset.add!], 1);
      setSaid("");
      requestAnimationFrame(() => hop(bar.current, 10, 0));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [change, byId]);

  const items = Object.entries(picked).flatMap(([id, n]) => {
    const d = byId.get(id);
    return d ? [{ ...d, n }] : [];
  });
  const total = items.reduce((a, d) => a + d.price * d.n, 0);
  const plates = items.reduce((a, d) => a + d.n, 0);
  const meals = items.filter((d) => d.meal).reduce((a, d) => a + d.n, 0);
  const share = async () => {
    const text = `리스카페에서 이렇게 시키자!\n${items.map((d) => `${d.ko} ${d.n}`).join("\n")}\n합계 ${won(total)}원`;
    const url = `${SITE}/menu?t=${encode(picked)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "리스카페에서 고른 상", text, url });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setSaid("고른 메뉴와 주소를 복사했어요. 친구에게 붙여 넣어 보내세요.");
    } catch {
      setSaid("복사하지 못했어요. 화면을 찍어서 보내 주세요.");
    }
  };

  const thumbs = items.filter((d) => d.photo).slice(0, 5);
  return (
    <>
      {plates > 0 && (
        <button ref={bar} type="button" className="tray" onClick={open}>
          <span className="tray-plates" aria-hidden="true">
            {thumbs.map((d) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${d.id}${d.n}`} {...dishImg(d.photo!)} sizes="64px" alt="" />
            ))}
          </span>
          <span className="tray-text">
            내 상 {plates}개 <b>{won(total)}원</b>
          </span>
          <span className="tray-open">펼치기</span>
        </button>
      )}
      <dialog ref={dialog} className="sheet" aria-labelledby="sheet-title" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        <div className="sheet-in">
          <header>
            <h2 id="sheet-title" ref={title} tabIndex={-1}>
              내가 고른 상
            </h2>
            <button type="button" className="sheet-close" onClick={() => dialog.current?.close()} aria-label="닫기">
              ×
            </button>
          </header>
          {items.length === 0 ? (
            <p>아직 비어 있어요. 메뉴판에서 먹고 싶은 접시를 담아 보세요.</p>
          ) : (
            <>
              <ul className="sheet-list">
                {items.map((d) => (
                  <li key={d.id}>
                    <span className="sheet-pic">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {d.photo && <img {...dishImg(d.photo)} sizes="64px" alt="" />}
                    </span>
                    <span className="sheet-name">
                      {d.ko}
                      <small>{won(d.price * d.n)}원</small>
                    </span>
                    <span className="step">
                      <button type="button" onClick={() => change([d.id], -1)} aria-label={`${d.ko} 하나 빼기`}>
                        −
                      </button>
                      <b aria-live="polite">{d.n}</b>
                      <button type="button" onClick={() => change([d.id], 1)} aria-label={`${d.ko} 하나 더`}>
                        +
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="sheet-sum">
                <p className="sheet-people">
                  몇 분이세요?
                  <span className="step">
                    <button type="button" onClick={() => setPeople(Math.max(1, people - 1))} aria-label="한 사람 줄이기">
                      −
                    </button>
                    <b aria-live="polite">{people}</b>
                    <button type="button" onClick={() => setPeople(Math.min(20, people + 1))} aria-label="한 사람 늘리기">
                      +
                    </button>
                  </span>
                </p>
                <p className="sheet-total">
                  합계 <b>{won(total)}원</b>
                  {people > 1 && <small>한 사람 {won(Math.ceil(total / people / 100) * 100)}원쯤</small>}
                </p>
              </div>
              {meals < people && (
                <p className="sheet-note">
                  여덟 살 이상이면 한 분이 메뉴 하나씩 부탁드려요. {people - meals}개만 더 고르면 돼요.
                </p>
              )}
              <div className="sheet-act">
                <button type="button" className="btn" onClick={share}>
                  같이 갈 친구에게 보내기
                </button>
                <button type="button" className="sheet-clear" onClick={() => write(KEY, "")}>
                  상 치우기
                </button>
              </div>
              <p className="sheet-said" role="status">
                {said || "주문은 매장에서 받아요. 자리에 앉아 이 화면을 보여 주세요."}
              </p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
