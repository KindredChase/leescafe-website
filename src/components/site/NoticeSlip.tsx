"use client";

import { useStored, write } from "@/lib/store";

export type SlipNotice = { id: string; title: string; body: string; important: boolean; updatedAt: number };
const KEY = "lees-notice-off";
const keyOf = (n: SlipNotice) => `${n.id}:${n.updatedAt}`;

/** 화면을 덮는 팝업 대신, 차양 바로 아래 붙여 두는 쪽지. 중요 공지는 떼어 낼 수 없다. */
export default function NoticeSlip({ notices }: { notices: SlipNotice[] }) {
  const off = (useStored(KEY) ?? "").split("|");
  const hide = (n: SlipNotice) => write(KEY, [...off, keyOf(n)].slice(-20).join("|"));
  const list = notices.filter((n) => n.important || !off.includes(keyOf(n)));
  if (!list.length) return null;
  return (
    <aside className="notes" aria-label="공지">
      {list.map((n) => (
        <div key={n.id} className="note">
          <b lang="en">Notice!</b>
          {n.body ? (
            <details>
              <summary>{n.title}</summary>
              <p>{n.body}</p>
            </details>
          ) : (
            <p className="note-one">{n.title}</p>
          )}
          {!n.important && (
            <button type="button" onClick={() => hide(n)} aria-label={`${n.title} 공지 닫기`}>
              ×
            </button>
          )}
        </div>
      ))}
    </aside>
  );
}
