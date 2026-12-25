import type { Metadata, Viewport } from "next";
import { fontVars } from "@/lib/fonts";
import { SITE } from "@/lib/shop";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: "리스카페",
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false },
  /* 네이버 서치어드바이저 소유 확인. 지우면 확인이 풀린다. */
  verification: { other: { "naver-site-verification": "be2d6371f15739fbfb9288246b023d804e733913" } },
  icons: {
    icon: [
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: "Lees Cafe", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#0d4334" };

/* 그리기 전에 정하는 두 가지.
   낮 · 밤: 한국 시간으로 오후 5시가 지나면 저녁 화면부터 보인다.
   미뤄 놓기(site.css · Motion): 자리가 적힌 주소, 새로고침, 뒤로 가기로 들어오면 미루지 않는다. 다 놓기 전에 쪽 안의
   바로 가기를 누르면 그 순간 나머지를 놓는다. 그래야 가려던 자리에 정확히 선다. 사파리에는 보던 자리를 붙들어 주는
   기능(overflow-anchor)이 없어서 처음 내리는 순간 놓는다. */
const beforePaint = `(function(){var h=new Date(Date.now()+324e5).getUTCHours();var d=document.documentElement;d.classList.add("js");d.dataset.time=h>=17||h<5?"night":"day";var n=performance.getEntriesByType("navigation")[0];function lay(){d.dataset.laid=""}if(location.hash||!n||n.type!=="navigate")lay();addEventListener("click",function(e){if(e.target.closest&&e.target.closest('a[href^="#"]'))lay()},true);if(!CSS.supports("overflow-anchor","auto"))addEventListener("scroll",lay,{once:true})})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={fontVars} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: beforePaint }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
