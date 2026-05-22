import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { DM_Serif_Display, Noto_Serif_KR } from "next/font/google";
import InstallGuide from "@/components/InstallGuide";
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
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Lees Cafe",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#074701",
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
      <body className="min-h-screen antialiased">
        {children}
        <InstallGuide />
      </body>
    </html>
  );
}
