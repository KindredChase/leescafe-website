import localFont from "next/font/local";

/** 로고 · 간판 · 메뉴판과 같은 글자(Rozha One). 영문 표제 전용. */
export const rozha = localFont({
  src: "../fonts/rozha-latin.woff2",
  variable: "--f-rozha",
  weight: "400",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

/** 한글 표제. core는 사이트에 쓰인 글자, rest는 관리자 화면에서 새로 넣은 글자용. */
export const hahmlet = localFont({
  src: "../fonts/hahmlet-900-core.woff2",
  variable: "--f-hahmlet",
  weight: "900",
  display: "swap",
  adjustFontFallback: false,
});
export const hahmletRest = localFont({
  src: "../fonts/hahmlet-900-rest.woff2",
  variable: "--f-hahmlet-rest",
  weight: "900",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const pretendard = localFont({
  src: "../fonts/pretendard-core.woff2",
  variable: "--f-pretendard",
  weight: "400 800",
  display: "swap",
  adjustFontFallback: "Arial",
});
export const pretendardRest = localFont({
  src: "../fonts/pretendard-rest.woff2",
  variable: "--f-pretendard-rest",
  weight: "400 800",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const fontVars = [rozha, hahmlet, hahmletRest, pretendard, pretendardRest].map((f) => f.variable).join(" ");
