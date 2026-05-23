import { brand, locations } from "@/lib/data";
import { MapPin, Phone, Camera, Map } from "lucide-react";
import InstallTrigger from "./InstallTrigger";
import ShareTrigger from "./ShareTrigger";

const quickLinks = [
  { label: "메뉴", href: "#menu" },
  { label: "이야기", href: "#story" },
  { label: "공간", href: "#space" },
  { label: "지점", href: "#locations" },
];

function ColTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className="relative mb-6 pb-4 text-[13px] font-bold uppercase text-cream-50"
      style={{ letterSpacing: "0.16em" }}
    >
      {children}
      <span className="absolute bottom-1.5 left-0 h-[3px] w-14 bg-bark" />
    </h3>
  );
}

export default function Footer() {
  return (
    <footer className="bg-forest-800 text-cream-50">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8 pt-16 pb-8">
        <div className="grid gap-12 border-b border-[var(--border-on-dark)] pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <div
              className="leading-none text-cream-50"
              style={{ fontFamily: "var(--font-dm-serif)", fontSize: "52px" }}
            >
              Lees
            </div>
            <div
              className="mt-2 text-[11px] font-semibold uppercase text-cream-300"
              style={{ letterSpacing: "0.32em" }}
            >
              Cafe · 리스카페
            </div>
            <p className="mt-6 max-w-[280px] text-[14px] leading-relaxed text-cream-200">
              {brand.tagline}. 2020년 판교 백현동에서 시작해, 넉넉하고 따뜻한 미
              서부식 한 끼를 대접합니다.
            </p>
          </div>

          {/* Quick links */}
          <nav>
            <ColTitle>바로가기</ColTitle>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-[14px] text-cream-200 transition-colors hover:text-cream-50"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <InstallTrigger />
              </li>
              <li>
                <ShareTrigger />
              </li>
            </ul>
          </nav>

          {/* Hours */}
          <div>
            <ColTitle>운영시간</ColTitle>
            <ul className="flex flex-col gap-3 text-[14px] text-cream-200">
              {locations.map((loc) => (
                <li key={loc.id} className="flex justify-between gap-4">
                  <span className="text-cream-50">{loc.name}</span>
                  <span>{loc.hours.replace("매일 ", "")}</span>
                </li>
              ))}
              <li className="mt-1 text-[13px] text-cream-300">연중무휴</li>
            </ul>
          </div>

          {/* Find us */}
          <div>
            <ColTitle>찾아오기</ColTitle>
            <ul className="flex flex-col gap-3 text-[14px] text-cream-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} />
                <span>{locations[0].address}</span>
              </li>
              <li>
                <a
                  href={`tel:${locations[2].phone}`}
                  className="flex items-center gap-2.5 transition-colors hover:text-cream-50"
                >
                  <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {locations[2].phone}
                </a>
              </li>
              <li>
                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-cream-50"
                >
                  <Camera className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {brand.instagram}
                </a>
              </li>
              <li>
                <a
                  href={locations[0].naverUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-cream-50"
                >
                  <Map className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  네이버 지도
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="flex flex-col items-center justify-between gap-2 pt-7 text-[12px] text-cream-300 sm:flex-row">
          <span style={{ letterSpacing: "0.04em" }}>
            © {new Date().getFullYear()} {brand.name}
          </span>
          <span className="flex items-center gap-3" style={{ letterSpacing: "0.04em" }}>
            <span>판교 · 정자 · 여의도</span>
            <span aria-hidden className="opacity-40">·</span>
            <a
              href="/admin/login"
              className="opacity-60 transition-opacity hover:opacity-100"
            >
              관리자
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
