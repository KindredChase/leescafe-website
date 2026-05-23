import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { setDocMerge, deleteDocument } from "@/lib/firestoreRest";
import { bustLiveCache } from "@/lib/dataLive";

function genId(): string {
  return `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function isYmd(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const id = typeof body.id === "string" && body.id ? body.id : genId();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const bodyText = typeof body.body === "string" ? body.body.trim() : "";
  const startAt = isYmd(body.startAt) ? body.startAt : "";
  const endAt = isYmd(body.endAt) ? body.endAt : "";
  const important = Boolean(body.important);

  if (!title) return NextResponse.json({ ok: false, error: "missing_title" }, { status: 400 });
  if (!startAt || !endAt)
    return NextResponse.json({ ok: false, error: "missing_dates" }, { status: 400 });
  if (Date.parse(endAt) < Date.parse(startAt))
    return NextResponse.json({ ok: false, error: "invalid_range" }, { status: 400 });

  const ok = await setDocMerge("notices", id, {
    title,
    body: bodyText,
    startAt,
    endAt,
    important,
    updatedAt: Date.now(),
  });
  if (!ok) return NextResponse.json({ ok: false, error: "write_failed" }, { status: 500 });
  bustLiveCache();
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  if (!id) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });

  const ok = await deleteDocument("notices", id);
  if (!ok) return NextResponse.json({ ok: false, error: "delete_failed" }, { status: 500 });
  bustLiveCache();
  return NextResponse.json({ ok: true });
}
