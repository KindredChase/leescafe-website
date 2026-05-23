import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { bustLiveCache } from "@/lib/dataLive";

const ALLOWED = new Set([
  "name",
  "badge",
  "desc",
  "address",
  "addressShort",
  "hours",
  "hoursNote",
  "parking",
  "phone",
  "naverUrl",
  "features",
]);

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });

  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (k === "id") continue;
    if (!ALLOWED.has(k)) continue;
    fields[k] = v;
  }
  fields.updatedAt = Date.now();

  const db = getAdminDb();
  if (!db) return NextResponse.json({ ok: false, error: "no_db" }, { status: 500 });

  await db.collection("locations").doc(id).set(fields, { merge: true });
  bustLiveCache();
  return NextResponse.json({ ok: true });
}
