"use client";

import { useState } from "react";
import type { Notice, Shop } from "@/lib/dataLive";
import { groupInfo, won, type Dish, type DishGroup } from "@/lib/dishes";
import { DAY_NAMES, kstNow, sayTime, type Branch, type BranchId, type SpecialDay } from "@/lib/shop";

type Tab = "days" | "dishes" | "branches" | "notices";
const TABS: { id: Tab; label: string }[] = [
  { id: "days", label: "하루만 다른 영업" },
  { id: "dishes", label: "메뉴" },
  { id: "branches", label: "지점 안내" },
  { id: "notices", label: "공지" },
];

export default function AdminClient({ branches, dishes, days, notices }: Shop) {
  const [tab, setTab] = useState<Tab>("days");
  return (
    <>
      <header className="ad-head">
        <h1>
          <span lang="en">Lees</span> 관리자
        </h1>
        <p>
          {/* 새 창에서 방금 고친 화면을 바로 확인한다 */}
          <a href="/" target="_blank" rel="noopener">
            홈페이지 보기
          </a>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              location.href = "/";
            }}
          >
            로그아웃
          </button>
        </p>
      </header>
      <nav className="ad-tabs" role="tablist" aria-label="고칠 것">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </nav>
      <div role="tabpanel">
        {tab === "days" && <Days branches={branches} initial={days} />}
        {tab === "dishes" && <Dishes branches={branches} dishes={dishes} />}
        {tab === "branches" && branches.map((b) => <BranchForm key={b.id} branch={b} />)}
        {tab === "notices" && <Notices initial={notices} />}
      </div>
    </>
  );
}

/* ── 공통 ─────────────────────────────────────────────────── */

type State = { busy: boolean; said: string; bad?: boolean };

/** 저장 단추 하나가 하는 일: 보내고, 됐는지 말로 알려 준다. */
function useSend() {
  const [state, setState] = useState<State>({ busy: false, said: "" });
  const send = async (url: string, init: RequestInit): Promise<{ ok: boolean; id?: string }> => {
    setState({ busy: true, said: "저장하는 중이에요" });
    try {
      const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
      if (res.status === 401) {
        setState({ busy: false, said: "로그인이 풀렸어요. 새로고침해서 다시 로그인해 주세요.", bad: true });
        return { ok: false };
      }
      const data = (await res.json()) as { ok: boolean; id?: string; error?: string };
      setState(data.ok ? { busy: false, said: "저장했어요. 홈페이지에 바로 보여요." } : { busy: false, said: `${data.error}.`, bad: true });
      return data;
    } catch {
      setState({ busy: false, said: "인터넷 연결을 확인하고 다시 눌러 주세요.", bad: true });
      return { ok: false };
    }
  };
  return { ...state, send, clear: () => setState({ busy: false, said: "" }) };
}

const Said = ({ said, bad }: Pick<State, "said" | "bad">) => (
  <span className={bad ? "ad-said is-bad" : "ad-said"} role="status">
    {said}
  </span>
);

const Field = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <label className="ad-field">
    <span>{label}</span>
    {children}
    {hint && <small>{hint}</small>}
  </label>
);

const TimeField = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <Field label={label}>
    <input type="time" value={value} onChange={(e) => onChange(e.target.value)} />
  </Field>
);

const today = () => kstNow().ymd;
const post = (body: unknown): RequestInit => ({ method: "POST", body: JSON.stringify(body) });

/* ── 하루만 다른 영업 ─────────────────────────────────────── */

function Days({ branches, initial }: { branches: Branch[]; initial: SpecialDay[] }) {
  const [list, setList] = useState(initial);
  const [branch, setBranch] = useState<BranchId>("yeouido");
  const [date, setDate] = useState(today());
  const [kind, setKind] = useState<"early" | "closed">("early");
  const [close, setClose] = useState("17:00");
  const [lastOrder, setLastOrder] = useState("16:30");
  const [note, setNote] = useState("");
  const s = useSend();
  const name = (id: string) => branches.find((b) => b.id === id)?.name ?? id;

  const add = async () => {
    const day = { branch, date, closed: kind === "closed", close: kind === "closed" ? "" : close, lastOrder: kind === "closed" ? "" : lastOrder, note };
    const { ok, id } = await s.send("/api/admin/days", post(day));
    if (ok && id) {
      setList((l) => [...l.filter((d) => d.id !== id), { ...day, id }]);
      setNote("");
    }
  };
  const remove = async (id: string) => {
    const { ok } = await s.send(`/api/admin/days?id=${id}`, { method: "DELETE" });
    if (ok) setList((l) => l.filter((d) => d.id !== id));
  };
  const coming = list.filter((d) => d.date >= today()).sort((a, b) => (a.date + a.branch).localeCompare(b.date + b.branch));

  return (
    <section className="ad-card">
      <h2>대관이나 사정으로 하루만 다르게 여는 날</h2>
      <p className="ad-help">그날 홈페이지의 ‘지금 열었나요?’와 영업시간이 저절로 바뀌고, 다음 날 원래대로 돌아와요.</p>
      <div className="ad-grid">
        <Field label="지점">
          <select value={branch} onChange={(e) => setBranch(e.target.value as BranchId)}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="날짜">
          <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="어떻게 달라지나요?">
          <select value={kind} onChange={(e) => setKind(e.target.value as "early" | "closed")}>
            <option value="early">닫는 시각이 달라요</option>
            <option value="closed">하루 쉬어요</option>
          </select>
        </Field>
        {kind === "early" && (
          <>
            <Field label="그날 닫는 시각">
              <input type="time" value={close} onChange={(e) => setClose(e.target.value)} />
            </Field>
            <Field label="그날 마지막 주문">
              <input type="time" value={lastOrder} onChange={(e) => setLastOrder(e.target.value)} />
            </Field>
          </>
        )}
      </div>
      <Field label="손님에게 보일 말 (없어도 돼요)" hint="예: 저녁에는 대관이 있어 일찍 닫아요">
        <input value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <p className="ad-bar">
        <Said {...s} />
        <button type="button" className="ad-save" disabled={s.busy} onClick={add}>
          이날 저장하기
        </button>
      </p>
      <h3>앞으로 다르게 여는 날</h3>
      {coming.length === 0 ? (
        <p className="ad-help">아직 없어요.</p>
      ) : (
        <ul className="ad-days">
          {coming.map((d) => (
            <li key={d.id}>
              <span>
                <b>
                  {name(d.branch)} {d.date.replaceAll("-", ". ")}
                </b>{" "}
                {d.closed ? "쉬어요" : `${sayTime(d.close)}에 닫아요`}
                {d.lastOrder && `, 마지막 주문 ${sayTime(d.lastOrder)}`}
                {d.note && ` · ${d.note}`}
              </span>
              <button type="button" className="ad-del" disabled={s.busy} onClick={() => remove(d.id)}>
                지우기
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ── 메뉴 ─────────────────────────────────────────────────── */

function Dishes({ branches, dishes }: { branches: Branch[]; dishes: Dish[] }) {
  return (
    <>
      <p className="ad-help">줄을 누르면 펼쳐져요. 가격은 숫자만 적으면 돼요.</p>
      {(Object.keys(groupInfo) as DishGroup[]).map((g) => (
        <section key={g} className="ad-card">
          <h2>{groupInfo[g].ko}</h2>
          {dishes
            .filter((d) => d.group === g)
            .map((d) => (
              <DishRow key={d.id} dish={d} branches={branches} />
            ))}
        </section>
      ))}
    </>
  );
}

function DishRow({ dish, branches }: { dish: Dish; branches: Branch[] }) {
  const [saved, setSaved] = useState(dish);
  const [d, setD] = useState(dish);
  const s = useSend();
  const set = (patch: Partial<Dish>) => {
    setD((x) => ({ ...x, ...patch }));
    s.clear();
  };
  const dirty = JSON.stringify(d) !== JSON.stringify(saved);
  const save = async () => {
    const { ok } = await s.send("/api/admin/dishes", post(d));
    if (ok) setSaved(d);
  };
  return (
    <details className="ad-dish">
      <summary>
        <b>
          {d.no && `${d.no}. `}
          {d.ko}
        </b>
        <span>{won(d.price)}원</span>
        {d.soldOut && <em>품절</em>}
        {d.hidden && <em>숨김</em>}
        {dirty && <em className="is-dirty">저장 전</em>}
      </summary>
      <div className="ad-grid">
        <Field label="이름">
          <input value={d.ko} onChange={(e) => set({ ko: e.target.value })} />
        </Field>
        <Field label="영문 이름">
          <input value={d.en} onChange={(e) => set({ en: e.target.value })} />
        </Field>
        <Field label="가격(원)">
          <input inputMode="numeric" value={d.price || ""} onChange={(e) => set({ price: Number(e.target.value.replace(/\D/g, "")) })} />
        </Field>
      </div>
      <Field label="설명">
        <textarea value={d.desc} onChange={(e) => set({ desc: e.target.value })} />
      </Field>
      <Field label="화살표(→) 뒤에 붙는 말 (없어도 돼요)">
        <input value={d.tip ?? ""} onChange={(e) => set({ tip: e.target.value })} />
      </Field>
      <fieldset className="ad-checks">
        <legend>파는 지점</legend>
        {branches.map((b) => (
          <label key={b.id}>
            <input type="checkbox" checked={d.at.includes(b.id)} onChange={(e) => set({ at: e.target.checked ? [...d.at, b.id] : d.at.filter((x) => x !== b.id) })} />
            {b.short}
          </label>
        ))}
      </fieldset>
      <fieldset className="ad-checks">
        <legend>상태</legend>
        <label>
          <input type="checkbox" checked={Boolean(d.soldOut)} onChange={(e) => set({ soldOut: e.target.checked })} />
          오늘은 다 떨어졌어요 (내일은 저절로 풀려요)
        </label>
        <label>
          <input type="checkbox" checked={Boolean(d.hidden)} onChange={(e) => set({ hidden: e.target.checked })} />
          메뉴판에서 숨기기
        </label>
      </fieldset>
      <p className="ad-bar">
        <Said {...s} />
        <button type="button" className="ad-save" disabled={s.busy || !dirty} onClick={save}>
          저장하기
        </button>
      </p>
    </details>
  );
}

/* ── 지점 안내 ────────────────────────────────────────────── */

function BranchForm({ branch }: { branch: Branch }) {
  const [saved, setSaved] = useState(branch);
  const [b, setB] = useState(branch);
  const s = useSend();
  const set = (patch: Partial<Branch>) => {
    setB((x) => ({ ...x, ...patch }));
    s.clear();
  };
  const hours = (patch: Partial<Branch["hours"]>) => set({ hours: { ...b.hours, ...patch } });
  const { rest, closedDays } = b.hours;
  const dirty = JSON.stringify(b) !== JSON.stringify(saved);
  const save = async () => {
    const { ok } = await s.send("/api/admin/branches", post(b));
    if (ok) setSaved(b);
  };
  return (
    <section className="ad-card">
      <h2>{b.name}</h2>
      <div className="ad-grid">
        <TimeField label="여는 시각" value={b.hours.open} onChange={(open) => hours({ open })} />
        <TimeField label="닫는 시각" value={b.hours.close} onChange={(close) => hours({ close })} />
        <TimeField label="마지막 주문" value={b.hours.lastOrder} onChange={(lastOrder) => hours({ lastOrder })} />
      </div>
      <fieldset className="ad-checks">
        <legend>브레이크타임</legend>
        <label>
          <input type="checkbox" checked={Boolean(rest)} onChange={(e) => hours({ rest: e.target.checked ? { from: "15:30", to: "17:00", lastOrder: "15:00" } : null })} />
          있어요
        </label>
      </fieldset>
      {rest && (
        <div className="ad-grid">
          <TimeField label="쉬기 전 마지막 주문" value={rest.lastOrder} onChange={(lastOrder) => hours({ rest: { ...rest, lastOrder } })} />
          <TimeField label="쉬기 시작" value={rest.from} onChange={(from) => hours({ rest: { ...rest, from } })} />
          <TimeField label="다시 여는 시각" value={rest.to} onChange={(to) => hours({ rest: { ...rest, to } })} />
        </div>
      )}
      <fieldset className="ad-checks">
        <legend>매주 쉬는 요일</legend>
        {DAY_NAMES.map((n, i) => (
          <label key={n}>
            <input type="checkbox" checked={closedDays.includes(i)} onChange={(e) => hours({ closedDays: e.target.checked ? [...closedDays, i].sort() : closedDays.filter((x) => x !== i) })} />
            {n}
          </label>
        ))}
      </fieldset>
      <div className="ad-grid">
        <Field label="전화번호">
          <input value={b.phone} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field label="찾아오는 길 한 줄">
          <input value={b.way} onChange={(e) => set({ way: e.target.value })} />
        </Field>
      </div>
      <Field label="주차">
        <textarea value={b.parking} onChange={(e) => set({ parking: e.target.value })} />
      </Field>
      <Field label="기다리는 방법">
        <textarea value={b.waiting} onChange={(e) => set({ waiting: e.target.value })} />
      </Field>
      <Field label="이 지점이라서 좋은 것" hint="한 줄에 하나씩">
        <textarea value={b.good.join("\n")} onChange={(e) => set({ good: e.target.value.split("\n") })} />
      </Field>
      <Field label="알고 오시면 좋은 것" hint="한 줄에 하나씩">
        <textarea value={b.know.join("\n")} onChange={(e) => set({ know: e.target.value.split("\n") })} />
      </Field>
      <p className="ad-bar">
        <Said {...s} />
        <button type="button" className="ad-save" disabled={s.busy || !dirty} onClick={save}>
          {b.name} 저장하기
        </button>
      </p>
    </section>
  );
}

/* ── 공지 ─────────────────────────────────────────────────── */

function Notices({ initial }: { initial: Notice[] }) {
  const [list, setList] = useState(initial);
  const [fresh, setFresh] = useState(0);
  return (
    <>
      <p className="ad-help">기간 안에 있는 공지는 홈페이지 맨 위에 쪽지로 붙어요. 끝나는 날이 지나면 저절로 떨어져요.</p>
      <NoticeForm
        key={`new-${fresh}`}
        onSaved={(n) => {
          setList((l) => [n, ...l]);
          setFresh(fresh + 1);
        }}
      />
      {list.map((n) => (
        <NoticeForm key={n.id} notice={n} onSaved={() => {}} onDeleted={() => setList((l) => l.filter((x) => x.id !== n.id))} />
      ))}
    </>
  );
}

function NoticeForm({ notice, onSaved, onDeleted }: { notice?: Notice; onSaved: (n: Notice) => void; onDeleted?: () => void }) {
  const [n, setN] = useState<Notice>(notice ?? { id: "", title: "", body: "", startAt: today(), endAt: today(), important: false, updatedAt: 0 });
  const s = useSend();
  const set = (patch: Partial<Notice>) => {
    setN((x) => ({ ...x, ...patch }));
    s.clear();
  };
  const save = async () => {
    const { ok, id } = await s.send("/api/admin/notices", post(n));
    if (ok && id) onSaved({ ...n, id });
  };
  const remove = async () => {
    if (!confirm(`‘${n.title}’ 공지를 지울까요?`)) return;
    const { ok } = await s.send(`/api/admin/notices?id=${encodeURIComponent(n.id)}`, { method: "DELETE" });
    if (ok) onDeleted?.();
  };
  return (
    <section className="ad-card">
      <h2>{notice ? notice.title : "새 공지"}</h2>
      <Field label="제목">
        <input value={n.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} />
      </Field>
      <Field label="자세한 내용 (없어도 돼요)">
        <textarea value={n.body} onChange={(e) => set({ body: e.target.value })} />
      </Field>
      <div className="ad-grid">
        <Field label="보여 주기 시작하는 날">
          <input type="date" value={n.startAt} onChange={(e) => set({ startAt: e.target.value })} />
        </Field>
        <Field label="마지막 날">
          <input type="date" value={n.endAt} onChange={(e) => set({ endAt: e.target.value })} />
        </Field>
      </div>
      <fieldset className="ad-checks">
        <legend>중요한 공지인가요?</legend>
        <label>
          <input type="checkbox" checked={n.important} onChange={(e) => set({ important: e.target.checked })} />
          손님이 닫을 수 없게 늘 보여 주기
        </label>
      </fieldset>
      <p className="ad-bar">
        <Said {...s} />
        {notice && (
          <button type="button" className="ad-del" disabled={s.busy} onClick={remove}>
            지우기
          </button>
        )}
        <button type="button" className="ad-save" disabled={s.busy || !n.title.trim()} onClick={save}>
          {notice ? "저장하기" : "공지 올리기"}
        </button>
      </p>
    </section>
  );
}
