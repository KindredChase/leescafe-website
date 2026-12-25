import { bad, readInput, save, str } from "@/lib/adminInput";
import { COLLECTIONS } from "@/lib/dataLive";
import { dishes } from "@/lib/dishes";
import { branches, kstNow } from "@/lib/shop";

export async function POST(req: Request) {
  const got = await readInput(req);
  if ("res" in got) return got.res;
  const { body } = got;
  if (!dishes.some((d) => d.id === body.id)) return bad("없는 메뉴예요");
  const price = Number(body.price);
  if (!Number.isInteger(price) || price < 100 || price > 1_000_000) return bad("가격을 숫자로 적어 주세요");
  const ko = str(body.ko, 60);
  if (!ko) return bad("이름을 적어 주세요");
  const at = Array.isArray(body.at) ? branches.map((b) => b.id).filter((id) => (body.at as unknown[]).includes(id)) : [];
  if (!at.length) return bad("파는 지점을 하나 이상 골라 주세요. 모두 안 팔면 ‘숨기기’를 켜 주세요");

  return save(COLLECTIONS.dishes, String(body.id), {
    ko,
    en: str(body.en, 60),
    desc: str(body.desc, 300),
    tip: str(body.tip, 200),
    price,
    at,
    soldOutOn: body.soldOut ? kstNow().ymd : "", // 그날만. 끄는 것을 잊어도 다음 날 풀린다
    hidden: Boolean(body.hidden),
  });
}
