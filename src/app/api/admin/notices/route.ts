import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { bad, isYmd, readInput, save, str } from "@/lib/adminInput";
import { bustLiveCache, COLLECTIONS } from "@/lib/dataLive";
import { deleteDocument } from "@/lib/firestoreRest";

const newId = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const isId = (v: unknown): v is string => typeof v === "string" && /^[\w-]{1,64}$/.test(v);

export async function POST(req: Request) {
  const got = await readInput(req);
  if ("res" in got) return got.res;
  const { body } = got;
  const title = str(body.title, 80);
  if (!title) return bad("제목을 적어 주세요");
  if (!isYmd(body.startAt) || !isYmd(body.endAt)) return bad("보여 줄 기간을 골라 주세요");
  if (body.endAt < body.startAt) return bad("끝나는 날이 시작하는 날보다 빨라요");
  return save(COLLECTIONS.notices, isId(body.id) ? body.id : newId(), {
    title,
    body: str(body.body, 1000),
    startAt: body.startAt,
    endAt: body.endAt,
    important: Boolean(body.important),
  });
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(req.url).searchParams.get("id");
  if (!isId(id)) return bad("없는 공지예요");
  if (!(await deleteDocument(COLLECTIONS.notices, id))) return bad("지우지 못했어요. 잠시 뒤 다시 눌러 주세요", 500);
  bustLiveCache();
  return NextResponse.json({ ok: true });
}
