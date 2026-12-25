import { branches } from "@/lib/shop";
import NavLink from "./NavLink";

/** 가게 차양 그대로: "Lees • 29 • Lees • 210 • Lees • 39". 번지수가 곧 지점으로 가는 문이다. */
export default function Awning() {
  return (
    <>
      <div className="canopy" aria-hidden="true" />
      <header className="valance">
        <nav aria-label="주 메뉴">
          <NavLink href="/" className="v-logo">
            <span lang="en">Lees</span>
            <span className="vh">카페 첫 화면</span>
          </NavLink>
          <span className="v-doors">
            {branches.map((b, i) => (
              <span key={b.id} className="v-door">
                {i > 0 && (
                  <span className="v-lees" aria-hidden="true">
                    <i>•</i>Lees
                  </span>
                )}
                <i aria-hidden="true">•</i>
                <NavLink href={`/${b.id}`} className="v-no">
                  <b>{b.no}</b> {b.short}
                </NavLink>
              </span>
            ))}
            <i className="v-end" aria-hidden="true">•</i>
          </span>
          <span className="v-side">
            <NavLink href="/menu" className="v-link">
              메뉴판
            </NavLink>
            <NavLink href="/party" className="v-link v-party">
              대관
            </NavLink>
          </span>
        </nav>
      </header>
    </>
  );
}
