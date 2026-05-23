import "server-only";
import { revalidatePath } from "next/cache";
import { listCollection, type FirestoreDoc } from "./firestoreRest";
import { locations as defaultLocations, menus as defaultMenus, type Location, type Menu } from "./data";

export type Notice = {
  id: string;
  title: string;
  body: string;
  startAt: string;
  endAt: string;
  important: boolean;
  updatedAt: number;
};

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : fallback;
}

function asStringArray(v: unknown, fallback: string[]): string[] {
  if (Array.isArray(v) && v.every((x) => typeof x === "string")) return v as string[];
  return fallback;
}

function mergeLocation(base: Location, o: Record<string, unknown> | undefined): Location {
  if (!o) return base;
  return {
    ...base,
    name: asString(o.name, base.name),
    badge: asString(o.badge, base.badge),
    desc: asString(o.desc, base.desc),
    address: asString(o.address, base.address),
    addressShort: asString(o.addressShort, base.addressShort),
    hours: asString(o.hours, base.hours),
    hoursNote: asString(o.hoursNote, base.hoursNote),
    parking: asString(o.parking, base.parking),
    phone: asString(o.phone, base.phone),
    naverUrl: asString(o.naverUrl, base.naverUrl),
    features: asStringArray(o.features, base.features),
  };
}

function mergeMenu(base: Menu, o: Record<string, unknown> | undefined): Menu {
  if (!o) return base;
  return {
    ...base,
    name: asString(o.name, base.name),
    nameEn: asString(o.nameEn, base.nameEn),
    desc: asString(o.desc, base.desc),
    category: asString(o.category, base.category),
    tag: asString(o.tag, base.tag),
  };
}

function toMap(docs: FirestoreDoc[]): Map<string, Record<string, unknown>> {
  const m = new Map<string, Record<string, unknown>>();
  for (const d of docs) m.set(d.id, d.data);
  return m;
}

export async function getLocations(): Promise<Location[]> {
  const overrides = toMap(await listCollection("locations"));
  return defaultLocations.map((loc) => mergeLocation(loc, overrides.get(loc.id)));
}

export async function getMenus(): Promise<Menu[]> {
  const overrides = toMap(await listCollection("menus"));
  return defaultMenus.map((m) => mergeMenu(m, overrides.get(String(m.id))));
}

export async function getNotices(): Promise<Notice[]> {
  const docs = await listCollection("notices");
  const list = docs.map<Notice>((d) => ({
    id: d.id,
    title: asString(d.data.title),
    body: asString(d.data.body),
    startAt: asString(d.data.startAt),
    endAt: asString(d.data.endAt),
    important: Boolean(d.data.important),
    updatedAt: Number(d.data.updatedAt ?? 0),
  }));
  list.sort((a, b) => b.updatedAt - a.updatedAt);
  return list;
}

export function bustLiveCache() {
  revalidatePath("/");
}

export function isNoticeActive(n: Notice, now = Date.now()): boolean {
  const start = n.startAt ? Date.parse(n.startAt) : Number.NEGATIVE_INFINITY;
  const end = n.endAt ? Date.parse(n.endAt) + 24 * 60 * 60 * 1000 - 1 : Number.POSITIVE_INFINITY;
  if (Number.isNaN(start) || Number.isNaN(end)) return false;
  return now >= start && now <= end;
}
