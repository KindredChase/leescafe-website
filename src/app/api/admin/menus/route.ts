import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { setDocMerge } from "@/lib/firestoreRest";
import { bustLiveCache } from "@/lib/dataLive";

const ALLOWED = new Set(["name", "nameEn", "desc", "category", "tag"]);

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  const id = body.id != null ? String(body.id) : "";
  if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });

  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (k === "id") continue;
    if (!ALLOWED.has(k)) continue;
    fields[k] = v;
  }
  fields.updatedAt = Date.now();

  const ok = await setDocMerge("menus", id, fields);
  if (!ok) return NextResponse.json({ ok: false, error: "write_failed" }, { status: 500 });
  bustLiveCache();
  return NextResponse.json({ ok: true });
}
