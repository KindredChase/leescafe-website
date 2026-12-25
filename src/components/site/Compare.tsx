import { DAY_NAMES, sayTime, type Branch } from "@/lib/shop";
import type { Dish } from "@/lib/dishes";

type Cell = { yes: boolean; note?: string };

/** "판교 정자 비교"를 찾는 분께: 같은 질문을 세 지점에 똑같이 묻는다. 답은 모두 영업시간 · 메뉴 값에서 나온다. */
export default function Compare({ branches, dishes }: { branches: Branch[]; dishes: Dish[] }) {
  const short = (t: string) => sayTime(t).replace("오후 ", "");
  const has = (b: Branch, id: string) => Boolean(dishes.find((d) => d.id === id && !d.hidden)?.at.includes(b.id));
  const rows: { q: string; cell: (b: Branch) => Cell }[] = [
    { q: "저녁에도 하나요?", cell: ({ hours: h }) => (h.close >= "18:00" ? { yes: true, note: `${short(h.close)}까지` } : { yes: false, note: `${short(h.close)}까지` }) },
    { q: "브레이크타임이 있나요?", cell: ({ hours: h }) => (h.rest ? { yes: true, note: `${short(h.rest.from)}–${short(h.rest.to)}` } : { yes: false }) },
    { q: "쉬는 날이 있나요?", cell: ({ hours: h }) => (h.closedDays.length ? { yes: true, note: `${h.closedDays.map((d) => DAY_NAMES[d]).join("·")}요일` } : { yes: false }) },
    { q: "스테이크와 치오피노도 있나요?", cell: (b) => ({ yes: has(b, "wagyu-steak") && has(b, "cioppino") }) },
    { q: "오후 디저트 토스트도 있나요?", cell: (b) => ({ yes: has(b, "dessert-toast") }) },
  ];
  return (
    <div className="compare">
      <h3 id="compare-title">어디로 갈까요?</h3>
      <table aria-labelledby="compare-title">
        <thead>
          <tr>
            <td />
            {branches.map((b) => (
              <th key={b.id} scope="col">
                <b lang="en">{b.no}</b>
                {b.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.q}>
              <th scope="row">{r.q}</th>
              {branches.map((b) => {
                const c = r.cell(b);
                return (
                  <td key={b.id}>
                    <strong className={c.yes ? "yn yes" : "yn no"}>
                      <span aria-hidden="true" lang="en">{c.yes ? "YES." : "NO."}</span>
                      <span className="vh">{c.yes ? "네" : "아니요"}</span>
                    </strong>
                    {c.note && <small>{c.note}</small>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
