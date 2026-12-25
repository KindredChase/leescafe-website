import type { Metadata } from "next";
import Link from "next/link";
import Awning from "@/components/site/Awning";
import Motion from "@/components/site/Motion";
import PlateImg from "@/components/site/PlateImg";
import Shout from "@/components/site/Shout";
import { branches } from "@/lib/shop";
import "./(site)/site.css";

export const metadata: Metadata = { title: "찾는 쪽이 없어요 | 리스카페" };

export default function NotFound() {
  return (
    <>
      <Awning />
      <main className="lost">
        <Shout q="Lost?" a="SIT DOWN." />
        <h1>찾는 쪽이 없어요. 커피 한 잔 드시고 다시 찾아볼까요?</h1>
        <p>
          <Link href="/" className="btn">첫 화면으로</Link>
          <Link href="/menu" className="btn btn-dark">메뉴판 보기</Link>
        </p>
        <ul>
          {branches.map((b) => (
            <li key={b.id}>
              <Link href={`/${b.id}`}>리스카페 {b.name}</Link>
            </li>
          ))}
        </ul>
        <span className="lost-cup" data-hop aria-hidden="true">
          <span data-hop-body>
            <PlateImg slug="drip-coffee" alt="" sizes="320px" eager />
          </span>
        </span>
      </main>
      <Motion />
    </>
  );
}
