"use client";

import { won } from "@/lib/dishes";
import { useStored, write } from "@/lib/store";
import PlateImg from "./PlateImg";

const KEY = "lees-cups";
export const saveCups = (n: number) => write(KEY, String(n), "sessionStorage");

/** 위에서 따라 마신 커피가 계산대에 그대로 남는다. 값은 몇 잔이든 같다. */
export default function CoffeeBill({ price }: { price: number }) {
  const n = Number(useStored(KEY, "sessionStorage")) || 0;
  if (n < 2) return null;
  return (
    <div className="bill">
      <div className="bill-cups" aria-hidden="true">
        {Array.from({ length: Math.min(n, 10) }, (_, i) => (
          <span key={i} data-hop>
            <span data-hop-body>
              <PlateImg slug="drip-coffee" alt="" sizes="90px" />
            </span>
          </span>
        ))}
      </div>
      <p>
        오늘 드신 커피 {n}잔, <b>{won(price)}원</b>
      </p>
    </div>
  );
}
