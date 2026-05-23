"use client";

import { useState } from "react";
import type { Location, Menu } from "@/lib/data";
import type { Notice } from "@/lib/dataLive";

type Props = {
  locations: Location[];
  menus: Menu[];
  notices: Notice[];
};

type Tab = "locations" | "menus" | "notices";

export default function AdminClient({ locations, menus, notices }: Props) {
  const [tab, setTab] = useState<Tab>("locations");

  return (
    <main className="min-h-screen bg-cream-100 px-4 py-10 lg:px-8">
      <div className="mx-auto max-w-[960px]">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1
              className="text-forest-800"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "30px",
                letterSpacing: "-0.02em",
              }}
            >
              리스카페 관리자
            </h1>
            <p className="mt-1 text-[14px] text-fg-muted">
              영업시간, 메뉴 설명, 공지 팝업을 관리합니다.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:gap-4 shrink-0">
            <a
              href="/"
              className="text-[13px] text-forest-700 underline-offset-4 hover:underline whitespace-nowrap"
            >
              ← 사이트 보기
            </a>
            <LogoutButton />
          </div>
        </header>

        <nav className="mb-6 flex gap-2 rounded-[14px] bg-cream-50 p-1.5">
          {(
            [
              { id: "locations", label: "지점" },
              { id: "menus", label: "메뉴" },
              { id: "notices", label: "공지 팝업" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-[10px] py-2.5 text-[14px] font-semibold transition-colors ${
                tab === t.id
                  ? "bg-forest-800 text-cream-50"
                  : "text-fg-muted hover:bg-cream-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === "locations" && <LocationsEditor initial={locations} />}
        {tab === "menus" && <MenusEditor initial={menus} />}
        {tab === "notices" && <NoticesEditor initial={notices} />}
      </div>
    </main>
  );
}

function LogoutButton() {
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/";
      }}
      className="text-[13px] text-fg-muted underline-offset-4 hover:underline whitespace-nowrap"
    >
      로그아웃
    </button>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-[18px] bg-cream-50 p-6 mb-5 shadow-[var(--shadow-sm)]">
      {children}
    </section>
  );
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block mb-4">
      <span className="block text-[13px] font-semibold text-forest-800 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block mt-1 text-[12px] text-fg-subtle">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-[10px] border border-[var(--border)] bg-cream-50 px-3.5 py-2.5 text-[14px] outline-none focus:border-forest-600";
const textareaCls = `${inputCls} resize-vertical min-h-[80px]`;

function SaveBar({
  saving,
  dirty,
  message,
  onSave,
}: {
  saving: boolean;
  dirty: boolean;
  message: string | null;
  onSave: () => void;
}) {
  return (
    <div className="mt-2 flex items-center justify-between">
      <span className="text-[13px] text-fg-muted">{message ?? ""}</span>
      <button
        type="button"
        disabled={saving || !dirty}
        onClick={onSave}
        className="btn btn--primary btn--sm"
        style={{ minWidth: 120 }}
      >
        {saving ? "저장 중…" : "저장"}
      </button>
    </div>
  );
}

function LocationsEditor({ initial }: { initial: Location[] }) {
  return (
    <div>
      {initial.map((loc) => (
        <LocationRow key={loc.id} loc={loc} />
      ))}
    </div>
  );
}

function LocationRow({ loc }: { loc: Location }) {
  const [draft, setDraft] = useState(loc);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(loc);

  function set<K extends keyof Location>(k: K, v: Location[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
    setMsg(null);
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: draft.id,
          name: draft.name,
          badge: draft.badge,
          desc: draft.desc,
          address: draft.address,
          addressShort: draft.addressShort,
          hours: draft.hours,
          hoursNote: draft.hoursNote,
          parking: draft.parking,
          phone: draft.phone,
          naverUrl: draft.naverUrl,
          features: draft.features,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "save_failed");
      setMsg("저장되었습니다.");
    } catch (e) {
      setMsg("저장 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <h2
        className="text-forest-800 mb-5"
        style={{ fontFamily: "var(--font-display)", fontSize: "22px" }}
      >
        {loc.name} <span className="text-[12px] text-fg-subtle">({loc.id})</span>
      </h2>

      <Field label="지점명">
        <input className={inputCls} value={draft.name} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="뱃지" hint="예: 본점, New (없으면 빈칸)">
        <input className={inputCls} value={draft.badge} onChange={(e) => set("badge", e.target.value)} />
      </Field>
      <Field label="한 줄 설명">
        <input className={inputCls} value={draft.desc} onChange={(e) => set("desc", e.target.value)} />
      </Field>
      <Field label="주소">
        <input className={inputCls} value={draft.address} onChange={(e) => set("address", e.target.value)} />
      </Field>
      <Field label="짧은 주소">
        <input className={inputCls} value={draft.addressShort} onChange={(e) => set("addressShort", e.target.value)} />
      </Field>
      <Field label="영업시간" hint="예: 매일 10:00 – 20:00">
        <input className={inputCls} value={draft.hours} onChange={(e) => set("hours", e.target.value)} />
      </Field>
      <Field label="영업시간 비고" hint="라스트오더 / 브레이크타임 등">
        <textarea className={textareaCls} value={draft.hoursNote} onChange={(e) => set("hoursNote", e.target.value)} />
      </Field>
      <Field label="주차 안내">
        <input className={inputCls} value={draft.parking} onChange={(e) => set("parking", e.target.value)} />
      </Field>
      <Field label="전화번호">
        <input className={inputCls} value={draft.phone} onChange={(e) => set("phone", e.target.value)} />
      </Field>
      <Field label="네이버 지도 URL">
        <input className={inputCls} value={draft.naverUrl} onChange={(e) => set("naverUrl", e.target.value)} />
      </Field>
      <Field label="특징 (쉼표로 구분)" hint="예: 연중무휴, 테라스 좌석">
        <input
          className={inputCls}
          value={draft.features.join(", ")}
          onChange={(e) =>
            set(
              "features",
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      </Field>

      <SaveBar saving={saving} dirty={dirty} message={msg} onSave={save} />
    </Card>
  );
}

function MenusEditor({ initial }: { initial: Menu[] }) {
  return (
    <div>
      {initial.map((m) => (
        <MenuRow key={m.id} menu={m} />
      ))}
    </div>
  );
}

function MenuRow({ menu }: { menu: Menu }) {
  const [draft, setDraft] = useState(menu);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const dirty = JSON.stringify(draft) !== JSON.stringify(menu);

  function set<K extends keyof Menu>(k: K, v: Menu[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
    setMsg(null);
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: draft.id,
          name: draft.name,
          nameEn: draft.nameEn,
          desc: draft.desc,
          category: draft.category,
          tag: draft.tag,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "save_failed");
      setMsg("저장되었습니다.");
    } catch (e) {
      setMsg("저장 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <h2
        className="text-forest-800 mb-5"
        style={{ fontFamily: "var(--font-display)", fontSize: "20px" }}
      >
        {menu.name}
      </h2>

      <Field label="한글 이름">
        <input className={inputCls} value={draft.name} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="영문 이름">
        <input className={inputCls} value={draft.nameEn} onChange={(e) => set("nameEn", e.target.value)} />
      </Field>
      <Field label="설명">
        <textarea className={textareaCls} value={draft.desc} onChange={(e) => set("desc", e.target.value)} />
      </Field>
      <Field label="카테고리" hint="예: 메인, 브런치">
        <input className={inputCls} value={draft.category} onChange={(e) => set("category", e.target.value)} />
      </Field>
      <Field label="태그" hint="예: Best, Signature, Popular (없으면 빈칸)">
        <input className={inputCls} value={draft.tag} onChange={(e) => set("tag", e.target.value)} />
      </Field>

      <SaveBar saving={saving} dirty={dirty} message={msg} onSave={save} />
    </Card>
  );
}

function NoticesEditor({ initial }: { initial: Notice[] }) {
  const [list, setList] = useState<Notice[]>(initial);
  const [showNew, setShowNew] = useState(false);

  function upsertLocal(n: Notice) {
    setList((prev) => {
      const idx = prev.findIndex((x) => x.id === n.id);
      if (idx >= 0) {
        const next = prev.slice();
        next[idx] = n;
        return next;
      }
      return [n, ...prev];
    });
  }

  function removeLocal(id: string) {
    setList((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[13px] text-fg-muted">
          기간 내에 있는 공지는 방문자에게 팝업으로 한 번 보입니다.
        </p>
        {!showNew && (
          <button onClick={() => setShowNew(true)} className="btn btn--ghost btn--sm">
            + 새 공지
          </button>
        )}
      </div>

      {showNew && (
        <NoticeForm
          mode="create"
          onSaved={(n) => {
            upsertLocal(n);
            setShowNew(false);
          }}
          onCancel={() => setShowNew(false)}
        />
      )}

      {list.length === 0 && !showNew && (
        <Card>
          <p className="text-[14px] text-fg-muted">아직 등록된 공지가 없습니다.</p>
        </Card>
      )}

      {list.map((n) => (
        <NoticeForm key={n.id} mode="edit" initial={n} onSaved={upsertLocal} onDeleted={() => removeLocal(n.id)} />
      ))}
    </div>
  );
}

const EMPTY_NOTICE: Notice = {
  id: "",
  title: "",
  body: "",
  startAt: "",
  endAt: "",
  important: false,
  updatedAt: 0,
};

function todayYmd(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function NoticeForm({
  mode,
  initial,
  onSaved,
  onCancel,
  onDeleted,
}: {
  mode: "create" | "edit";
  initial?: Notice;
  onSaved: (n: Notice) => void;
  onCancel?: () => void;
  onDeleted?: () => void;
}) {
  const seed: Notice =
    initial ?? { ...EMPTY_NOTICE, startAt: todayYmd(), endAt: todayYmd() };
  const [draft, setDraft] = useState<Notice>(seed);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function set<K extends keyof Notice>(k: K, v: Notice[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
    setMsg(null);
  }

  async function save() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: draft.id || undefined,
          title: draft.title,
          body: draft.body,
          startAt: draft.startAt,
          endAt: draft.endAt,
          important: draft.important,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "save_failed");
      const saved: Notice = { ...draft, id: data.id ?? draft.id, updatedAt: Date.now() };
      onSaved(saved);
      setMsg("저장되었습니다.");
    } catch (e) {
      setMsg("저장 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setSaving(false);
    }
  }

  async function del() {
    if (!draft.id) return;
    if (!confirm("이 공지를 삭제할까요?")) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/notices?id=${encodeURIComponent(draft.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? "delete_failed");
      onDeleted?.();
    } catch (e) {
      setMsg("삭제 실패: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <Field label="제목">
        <input className={inputCls} value={draft.title} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="내용" hint="줄바꿈 가능">
        <textarea className={textareaCls} value={draft.body} onChange={(e) => set("body", e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="시작일">
          <input
            type="date"
            className={inputCls}
            value={draft.startAt}
            onChange={(e) => set("startAt", e.target.value)}
          />
        </Field>
        <Field label="종료일">
          <input
            type="date"
            className={inputCls}
            value={draft.endAt}
            onChange={(e) => set("endAt", e.target.value)}
          />
        </Field>
      </div>
      <label className="flex items-center gap-2 mb-3">
        <input
          type="checkbox"
          checked={draft.important}
          onChange={(e) => set("important", e.target.checked)}
        />
        <span className="text-[14px]">중요 공지로 강조 (다시 보지 않기 적용 X — 매번 표시)</span>
      </label>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[13px] text-fg-muted">{msg ?? ""}</span>
        <div className="flex gap-2">
          {mode === "create" && onCancel && (
            <button type="button" onClick={onCancel} className="btn btn--ghost btn--sm">
              취소
            </button>
          )}
          {mode === "edit" && (
            <button
              type="button"
              onClick={del}
              disabled={saving}
              className="btn btn--ghost btn--sm"
              style={{ color: "#b91c1c" }}
            >
              삭제
            </button>
          )}
          <button type="button" onClick={save} disabled={saving} className="btn btn--primary btn--sm">
            {saving ? "저장 중…" : "저장"}
          </button>
        </div>
      </div>
    </Card>
  );
}
