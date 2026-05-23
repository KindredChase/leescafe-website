import "server-only";
import { revalidatePath } from "next/cache";
import { getAdminDb } from "./firebaseAdmin";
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

async function fetchOverridesMap(collection: string): Promise<Map<string, Record<string, unknown>>> {
  const db = getAdminDb();
  if (!db) return new Map();
  try {
    const snap = await db.collection(collection).get();
    const map = new Map<string, Record<string, unknown>>();
    snap.forEach((doc) => map.set(doc.id, doc.data() as Record<string, unknown>));
    return map;
  } catch (err) {
    console.error(`[dataLive] fetch ${collection} failed:`, err);
    return new Map();
  }
}

export async function getLocations(): Promise<Location[]> {
  const overrides = await fetchOverridesMap("locations");
  return defaultLocations.map((loc) => mergeLocation(loc, overrides.get(loc.id)));
}

export async function getMenus(): Promise<Menu[]> {
  const overrides = await fetchOverridesMap("menus");
  return defaultMenus.map((m) => mergeMenu(m, overrides.get(String(m.id))));
}

export async function getNotices(): Promise<Notice[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("notices").orderBy("updatedAt", "desc").get();
    const out: Notice[] = [];
    snap.forEach((doc) => {
      const d = doc.data();
      out.push({
        id: doc.id,
        title: asString(d.title),
        body: asString(d.body),
        startAt: asString(d.startAt),
        endAt: asString(d.endAt),
        important: Boolean(d.important),
        updatedAt: Number(d.updatedAt ?? 0),
      });
    });
    return out;
  } catch (err) {
    console.error("[dataLive] fetch notices failed:", err);
    return [];
  }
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
