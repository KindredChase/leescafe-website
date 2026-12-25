import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminGuard";
import { bad, isTime, isYmd, readInput, save, str } from "@/lib/adminInput";
import { bustLiveCache, COLLECTIONS } from "@/lib/dataLive";
import { deleteDocument } from "@/lib/firestoreRest";
import { branches } from "@/lib/shop";

export async function POST(req: Request) {
  const got = await readInput(req);
  if ("res" in got) return got.res;
  const { body } = got;
  const branch = branches.find((b) => b.id === body.branch);
  if (!branch) return bad("지점을 골라 주세요");
  if (!isYmd(body.date)) return bad("날짜를 골라 주세요");
  const closed = Boolean(body.closed);
  if (!closed && !isTime(body.close)) return bad("닫는 시각을 적어 주세요");
  /* 지점과 날짜가 곧 이름이라, 같은 날을 다시 저장하면 덮어쓴다 */
  return save(COLLECTIONS.days, `${branch.id}_${body.date}`, {
    branch: branch.id,
    date: body.date,
    closed,
    close: !closed && isTime(body.close) ? body.close : "",
    lastOrder: !closed && isTime(body.lastOrder) ? body.lastOrder : "",
    note: str(body.note, 120),
  });
}

export async function DELETE(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^(pangyo|jeongja|yeouido)_\d{4}-\d{2}-\d{2}$/.test(id)) return bad("없는 날이에요");
  if (!(await deleteDocument(COLLECTIONS.days, id))) return bad("지우지 못했어요. 잠시 뒤 다시 눌러 주세요", 500);
  bustLiveCache();
  return NextResponse.json({ ok: true });
}
