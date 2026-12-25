import { bad, isTime, lines, readInput, save, str, type Input } from "@/lib/adminInput";
import { COLLECTIONS } from "@/lib/dataLive";
import { branches, toMin } from "@/lib/shop";

export async function POST(req: Request) {
  const got = await readInput(req);
  if ("res" in got) return got.res;
  const { body } = got;
  if (!branches.some((b) => b.id === body.id)) return bad("없는 지점이에요");

  const h = (body.hours ?? {}) as Input;
  if (!isTime(h.open) || !isTime(h.close) || !isTime(h.lastOrder)) return bad("여는 시각, 닫는 시각, 마지막 주문을 모두 적어 주세요");
  if (toMin(h.open) >= toMin(h.close)) return bad("닫는 시각이 여는 시각보다 늦어야 해요");
  if (toMin(h.lastOrder) > toMin(h.close)) return bad("마지막 주문이 닫는 시각보다 늦어요");
  let rest: Input | null = null;
  if (h.rest) {
    const r = h.rest as Input;
    if (!isTime(r.from) || !isTime(r.to) || !isTime(r.lastOrder)) return bad("브레이크타임 시각을 모두 적어 주세요");
    if (!(toMin(h.open) < toMin(r.from) && toMin(r.from) < toMin(r.to) && toMin(r.to) < toMin(h.close))) return bad("브레이크타임이 영업시간 안에 있어야 해요");
    if (toMin(r.lastOrder) > toMin(r.from)) return bad("쉬기 전 마지막 주문이 브레이크타임보다 늦어요");
    rest = { from: r.from, to: r.to, lastOrder: r.lastOrder };
  }
  const closedDays = Array.isArray(h.closedDays) ? [...new Set(h.closedDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))] : [];
  if (closedDays.length === 7) return bad("일주일을 모두 쉴 수는 없어요");

  return save(COLLECTIONS.branches, String(body.id), {
    phone: str(body.phone, 20),
    way: str(body.way, 120),
    parking: str(body.parking),
    waiting: str(body.waiting),
    good: lines(body.good),
    know: lines(body.know),
    hours: { open: h.open, close: h.close, lastOrder: h.lastOrder, rest, closedDays },
  });
}
