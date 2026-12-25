import { dots } from "@/lib/dishes";
import type { Faq } from "@/lib/faq";

/** 답부터 크게. 펼치면 자세히. */
export default function YesNo({ items, title, id = "faq" }: { items: Faq[]; title: string; id?: string }) {
  return (
    <section className="yesno" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <div className="yesno-list">
        {items.map((f) => (
          <details key={f.q}>
            <summary>
              <span className="yn-q">{f.q}</span>
              <strong className={f.yes ? "yn yes" : "yn no"}>
                <span aria-hidden="true" lang="en">{f.yes ? "YES." : "NO."}</span>
                <span className="vh">{f.yes ? "네" : "아니요"}</span>
              </strong>
            </summary>
            <p>{dots(f.a)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
