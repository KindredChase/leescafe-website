import "server-only";
import { NextResponse } from "next/server";
import { requireAdmin } from "./adminGuard";
import { bustLiveCache } from "./dataLive";
import { setDocMerge } from "./firestoreRest";

/** 관리자 화면에서 온 값은 여기서 모양을 확인한 뒤에만 저장한다. */
export type Input = Record<string, unknown>;

export const isTime = (v: unknown): v is string => typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const isYmd = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
export const str = (v: unknown, max = 600) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const lines = (v: unknown) => (Array.isArray(v) ? v.map((x) => str(x, 200)).filter(Boolean).slice(0, 12) : []);

export const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** 로그인 확인 → 본문 읽기. 문제가 있으면 바로 돌려줄 응답을 준다. */
export async function readInput(req: Request): Promise<{ body: Input } | { res: NextResponse }> {
  const denied = await requireAdmin();
  if (denied) return { res: denied };
  try {
    const body = await req.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return { body: body as Input };
  } catch {}
  return { res: bad("입력을 읽지 못했어요") };
}

export async function save(collection: string, id: string, fields: Input) {
  const ok = await setDocMerge(collection, id, { ...fields, updatedAt: Date.now() });
  if (!ok) return bad("저장하지 못했어요. 잠시 뒤 다시 눌러 주세요", 500);
  bustLiveCache();
  return NextResponse.json({ ok: true, id });
}
