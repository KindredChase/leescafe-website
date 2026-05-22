import type { Metadata } from "next";
import localFont from "next/font/local";
import { DM_Serif_Display, Noto_Serif_KR } from "next/font/google";
import "./globals.css";

/* Pretendard — body & UI. Korean-supporting variable font, from the
   Lee's Cafe design handoff. */
const pretendard = localFont({
  src: "../fonts/PretendardVariable.woff2",
  variable: "--font-pretendard",
  weight: "45 920",
  display: "swap",
});

/* DM Serif Display — Latin display serif (wordmark, English accents). */
const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

/* Noto Serif KR — Korean display serif companion to DM Serif Display. */
const notoSerifKr = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://leescafe.kr"),
  title: "Lees Cafe | 캐주얼 아메리칸 다이너",
  description:
    "2020년 판교에서 시작한 캐주얼 아메리칸 다이너 리스카페. 판교 · 정자 · 여의도에서 만나는 넉넉하고 따뜻한 미 서부식 브런치 & 디너.",
  keywords: [
    "리스카페",
    "판교맛집",
    "정자맛집",
    "여의도맛집",
    "브런치",
    "미국식식당",
    "아메리칸다이너",
    "이탈리안아메리칸",
  ],
  openGraph: {
    title: "Lees Cafe | 캐주얼 아메리칸 다이너",
    description:
      "판교 · 정자 · 여의도에서 만나는 넉넉하고 따뜻한 미 서부식 브런치 & 디너.",
    url: "https://leescafe.kr",
    siteName: "Lees Cafe",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${pretendard.variable} ${dmSerif.variable} ${notoSerifKr.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
