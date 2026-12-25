import type { MetadataRoute } from "next";
import { dishes } from "@/lib/dishes";
import { branches, SITE } from "@/lib/shop";

/** 내용을 크게 고친 날에만 바꾼다. 검색엔진은 이 날짜가 믿을 만할 때만 참고한다. */
const UPDATED = "2026-12-25";

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, images: string[]) => ({ url: `${SITE}${path}`, lastModified: UPDATED, images: images.map((i) => `${SITE}${i}`) });
  const front = { pangyo: ["pangyo-rain", "pangyo-front"], jeongja: ["jeongja-snow", "jeongja-hall"], yeouido: ["yeouido-day", "yeouido-night"] };
  return [
    page("", ["/og/home.jpg"]),
    page("/menu", [...new Set(dishes.flatMap((d) => (d.photo ? [`/dish/${d.photo}-960.webp`] : [])))]),
    ...branches.map((b) => page(`/${b.id}`, front[b.id].map((n) => `/photo/${n}-1080.webp`))),
    page("/party", ["/photo/yeouido-night-1080.webp"]),
  ];
}
