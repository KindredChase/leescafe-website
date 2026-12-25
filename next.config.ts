import type { NextConfig } from "next";

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  /* 정적 파일의 캐시는 Cloudflare가 읽는 public/_headers에 있다. */
  async headers() {
    return [{ source: "/:path*", headers }];
  },
  async redirects() {
    return [
      /* www로 열어도 한 주소로 모은다. 검색엔진이 같은 화면을 둘로 세지 않게. */
      { source: "/:path*", has: [{ type: "host", value: "www.leescafe.kr" }], destination: "https://leescafe.kr/:path*", permanent: true },
      { source: "/jungja", destination: "/jeongja", permanent: true },
      { source: "/pankyo", destination: "/pangyo", permanent: true },
      { source: "/yeoido", destination: "/yeouido", permanent: true },
    ];
  },
};

export default nextConfig;
