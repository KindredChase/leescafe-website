import "server-only";
import { cache } from "react";
import { revalidatePath } from "next/cache";
import { listCollection, type FirestoreDoc } from "./firestoreRest";
import { branches as baseBranches, kstNow, type Branch, type BranchId, type Hours, type SpecialDay } from "./shop";
import { dishes as baseDishes, type Dish } from "./dishes";

/**
 * 관리자 화면에서 저장한 값을 기본값 위에 덮는다.
 *
 * 새 화면은 v2_* 모음을 쓴다. 예전 화면의 `locations` · `menus`는 저장할 때마다 모든 칸을 덮어써서,
 * 그대로 읽으면 옛 문구(예: 정자점 '연중무휴')가 새 기본값을 가린다. 되돌릴 때를 위해 지우지 않고 그대로 둔다.
 */
export const COLLECTIONS = { branches: "v2_branches", dishes: "v2_dishes", days: "v2_days", notices: "notices" } as const;

export type Notice = {
  id: string;
  title: string;
  body: string;
  startAt: string;
  endAt: string;
  important: boolean;
  updatedAt: number;
};

type Raw = Record<string, unknown>;
const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const str = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback);
const text = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);
const lines = (v: unknown, fallback: string[]) =>
  Array.isArray(v) && v.every((x) => typeof x === "string") ? (v as string[]).filter((x) => x.trim()) : fallback;

const mergeHours = (base: Hours, o: unknown): Hours => {
  if (!o || typeof o !== "object") return base;
  const h = o as Raw;
  const rest = h.rest as Raw | null | undefined;
  return {
    open: isTime(h.open) ? h.open : base.open,
    close: isTime(h.close) ? h.close : base.close,
    lastOrder: isTime(h.lastOrder) ? h.lastOrder : base.lastOrder,
    rest:
      rest === null
        ? null
        : rest && isTime(rest.from) && isTime(rest.to)
          ? { from: rest.from, to: rest.to, lastOrder: isTime(rest.lastOrder) ? rest.lastOrder : rest.from }
          : base.rest,
    closedDays: Array.isArray(h.closedDays)
      ? h.closedDays.filter((d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6)
      : base.closedDays,
  };
};

const mergeBranch = (b: Branch, o?: Raw): Branch =>
  o
    ? {
        ...b,
        phone: text(o.phone, b.phone),
        way: text(o.way, b.way),
        parking: text(o.parking, b.parking),
        waiting: text(o.waiting, b.waiting),
        good: lines(o.good, b.good),
        know: lines(o.know, b.know),
        hours: mergeHours(b.hours, o.hours),
      }
    : b;

const mergeDish = (d: Dish, o?: Raw): Dish =>
  o
    ? {
        ...d,
        ko: text(o.ko, d.ko),
        en: text(o.en, d.en),
        desc: str(o.desc, d.desc),
        tip: str(o.tip, d.tip ?? "") || undefined,
        price: typeof o.price === "number" && o.price > 0 ? o.price : d.price,
        soldOut: o.soldOutOn === kstNow().ymd,
        hidden: Boolean(o.hidden),
        at: Array.isArray(o.at) && o.at.length ? (o.at.filter((x) => ["pangyo", "jeongja", "yeouido"].includes(String(x))) as BranchId[]) : d.at,
      }
    : d;

const byId = (docs: FirestoreDoc[]) => new Map(docs.map((d) => [d.id, d.data]));

const toDay = (d: FirestoreDoc): SpecialDay => ({
  id: d.id,
  branch: str(d.data.branch, "") as BranchId,
  date: str(d.data.date, ""),
  closed: Boolean(d.data.closed),
  close: isTime(d.data.close) ? d.data.close : "",
  lastOrder: isTime(d.data.lastOrder) ? d.data.lastOrder : "",
  note: str(d.data.note, ""),
});

const toNotice = (d: FirestoreDoc): Notice => ({
  id: d.id,
  title: str(d.data.title, ""),
  body: str(d.data.body, ""),
  startAt: str(d.data.startAt, ""),
  endAt: str(d.data.endAt, ""),
  important: Boolean(d.data.important),
  updatedAt: Number(d.data.updatedAt ?? 0),
});

export type Shop = { branches: Branch[]; dishes: Dish[]; days: SpecialDay[]; notices: Notice[] };

/** 한 번 그릴 때 한 번만 읽는다. 비밀값이 없으면(임시 주소) 기본값이 그대로 나온다. */
export const getShop = cache(async (): Promise<Shop> => {
  const [b, d, s, n] = await Promise.all([
    listCollection(COLLECTIONS.branches),
    listCollection(COLLECTIONS.dishes),
    listCollection(COLLECTIONS.days),
    listCollection(COLLECTIONS.notices),
  ]);
  const bm = byId(b);
  const dm = byId(d);
  return {
    branches: baseBranches.map((x) => mergeBranch(x, bm.get(x.id))),
    dishes: baseDishes.map((x) => mergeDish(x, dm.get(x.id))),
    days: s.map(toDay).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.date >= kstNow().ymd), // 지난 날은 뺀다
    notices: n.map(toNotice).sort((x, y) => y.updatedAt - x.updatedAt),
  };
});

export function bustLiveCache() {
  revalidatePath("/", "layout");
}

/** 공지 기간은 한국 날짜로 본다(시작일 0시부터 끝나는 날 자정까지). */
export function isNoticeActive(n: Notice, now = Date.now()): boolean {
  const ymd = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return (!n.startAt || ymd >= n.startAt) && (!n.endAt || ymd <= n.endAt);
}
