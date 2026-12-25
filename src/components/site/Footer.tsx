import Link from "next/link";
import CoffeeBill from "./CoffeeBill";
import FootTools from "./FootTools";
import { isPreview } from "@/lib/seo";
import { EMAIL, hoursLine, INSTAGRAM, telHref, type Branch } from "@/lib/shop";

export default function Footer({ branches, coffee }: { branches: Branch[]; coffee: number }) {
  return (
    <footer className="foot">
      <CoffeeBill price={coffee} />
      <p className="foot-shout" lang="en">
        <span className="vh">i LEES you.</span>
        {[..."i LEES you."].map((c, i) => (c === " " ? <i key={i} /> : <span key={i} data-hop aria-hidden="true"><span data-hop-body>{c}</span></span>))}
      </p>
      <ul className="foot-shops">
        {branches.map((b) => (
          <li key={b.id}>
            <Link href={`/${b.id}`}>
              <b lang="en">{b.no}</b> 리스카페 {b.name}
            </Link>
            <address>
              <span className="nb">{b.locality} {b.street},</span> <span className="nb">{b.detail}</span>
              <br />
              <a href={telHref(b)}>{b.phone}</a>
              <br />
              {hoursLine(b)}
            </address>
          </li>
        ))}
      </ul>
      <nav className="foot-links" aria-label="바닥 메뉴">
        <Link href="/menu">메뉴판</Link>
        <Link href="/party">대관</Link>
        <a href={INSTAGRAM} target="_blank" rel="noopener">인스타그램 @leesfamouscafe</a>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <FootTools />
      </nav>
      <p className="foot-legal">
        주식회사 리스카페 · 전 지점 직영
        {/* 관리자 화면은 스타일이 달라서 새로 연다. 임시 주소에는 올리지 않는다. */}
        {!isPreview && <a href="/admin" rel="nofollow">관리자</a>}
      </p>
    </footer>
  );
}
