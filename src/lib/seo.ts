import type { Metadata } from "next";
import { frontPhoto } from "@/components/site/Storefronts";
import type { Faq } from "./faq";
import { dishes as baseDishes, groupInfo, type Dish, type DishGroup } from "./dishes";
import { EMAIL, INSTAGRAM, naverPlace, SITE, type Branch, type SpecialDay } from "./shop";

/** 임시 주소는 검색에 잡히면 안 된다. 빌드할 때 PREVIEW=1을 주면 모든 쪽이 noindex가 된다. */
export const isPreview = process.env.NEXT_PUBLIC_PREVIEW === "1";

type PageMeta = { path: string; title: string; description: string; image: string; imageAlt?: string };

/** 쪽마다 제목 · 설명 · 정식 주소 · 공유 그림을 한 번에. 네이버는 설명을 80자쯤에서 자른다. */
export const pageMeta = ({ path, title, description, image, imageAlt = title }: PageMeta): Metadata => ({
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "리스카페",
    url: path,
    title,
    description,
    images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
  ...(isPreview && { robots: { index: false, follow: false } }),
});

/* ── 구조화 데이터 ───────────────────────────────────────── */

const ORG = `${SITE}/#org`;
const WEB = `${SITE}/#site`;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const EN: Record<Branch["id"], string> = { pangyo: "Pangyo", jeongja: "Jeongja", yeouido: "Yeouido" };

export const orgLd = () => ({
  "@type": "Organization",
  "@id": ORG,
  name: "리스카페",
  alternateName: ["Lees Cafe", "LEES CAFE", "리스 카페"],
  legalName: "주식회사 리스카페",
  url: SITE,
  logo: `${SITE}/icons/icon-512.png`,
  email: EMAIL,
  foundingDate: "2020",
  sameAs: [INSTAGRAM],
});

export const siteLd = () => ({
  "@type": "WebSite",
  "@id": WEB,
  url: SITE,
  name: "리스카페",
  alternateName: ["Lees Cafe", "leescafe.kr"],
  inLanguage: "ko-KR",
  publisher: { "@id": ORG },
});

/** 휴무일을 빼고, 브레이크타임이 있으면 두 토막으로 나눈다. */
const openingLd = (b: Branch) => {
  const { open, close, rest, closedDays } = b.hours;
  const dayOfWeek = DAYS.filter((_, i) => !closedDays.includes(i));
  const spans = rest ? [[open, rest.from], [rest.to, close]] : [[open, close]];
  return spans.map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes }));
};

/** 대관처럼 하루만 다른 날. 쉬는 날은 opens · closes를 00:00으로 적는 것이 약속이다. */
const specialLd = (b: Branch, days: SpecialDay[]) =>
  days
    .filter((d) => d.branch === b.id)
    .map((d) => ({
      "@type": "OpeningHoursSpecification",
      validFrom: d.date,
      validThrough: d.date,
      opens: d.closed ? "00:00" : b.hours.open,
      closes: d.closed ? "00:00" : d.close || b.hours.close,
    }));

export const restaurantLd = (b: Branch, dishes: Dish[] = baseDishes, days: SpecialDay[] = []) => {
  const prices = dishes.filter((d) => d.at.includes(b.id) && (d.group === "main" || d.group === "house")).map((d) => d.price);
  const special = specialLd(b, days);
  return {
    "@type": "Restaurant",
    "@id": `${SITE}/${b.id}#restaurant`,
    name: `리스카페 ${b.name}`,
    alternateName: `Lees Cafe ${EN[b.id]}`,
    url: `${SITE}/${b.id}`,
    image: [`${SITE}/og/${b.id}.jpg`, `${SITE}/photo/${frontPhoto[b.id].name}-1080.webp`],
    telephone: `+82-${b.phone.replace(/^0/, "")}`,
    address: {
      "@type": "PostalAddress",
      addressCountry: "KR",
      addressRegion: b.region,
      addressLocality: b.locality,
      streetAddress: `${b.street}, ${b.detail}`,
    },
    geo: { "@type": "GeoCoordinates", latitude: b.lat, longitude: b.lng },
    hasMap: naverPlace(b),
    openingHoursSpecification: openingLd(b),
    ...(special.length && { specialOpeningHoursSpecification: special }),
    servesCuisine: ["미국식", "브런치", "American"],
    priceRange: `₩${Math.min(...prices).toLocaleString("en-US")}–₩${Math.max(...prices).toLocaleString("en-US")}`,
    currenciesAccepted: "KRW",
    acceptsReservations: false,
    menu: `${SITE}/menu`,
    parentOrganization: { "@id": ORG },
    sameAs: [naverPlace(b), INSTAGRAM],
  };
};

export const menuLd = (dishes: Dish[]) => ({
  "@type": "Menu",
  "@id": `${SITE}/menu#menu`,
  name: "리스카페 메뉴",
  url: `${SITE}/menu`,
  inLanguage: "ko-KR",
  hasMenuSection: (Object.keys(groupInfo) as DishGroup[])
    .map((g) => ({ g, items: dishes.filter((d) => d.group === g) }))
    .filter((s) => s.items.length)
    .map(({ g, items }) => ({
      "@type": "MenuSection",
      name: groupInfo[g].ko,
      hasMenuItem: items.map((d) => ({
        "@type": "MenuItem",
        name: d.ko,
        alternateName: d.en,
        description: d.desc,
        ...(d.photo && { image: `${SITE}/dish/${d.photo}-960.webp` }),
        offers: { "@type": "Offer", price: d.price, priceCurrency: "KRW" },
      })),
    })),
});

export const faqLd = (items: Faq[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: `${f.yes ? "네." : "아니요."} ${f.a}` },
  })),
});

export const crumbLd = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["리스카페", "/"] as [string, string], ...trail].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: `${SITE}${path === "/" ? "" : path}`,
  })),
});
