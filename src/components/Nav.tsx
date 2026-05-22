"use client";

import { useEffect, useState } from "react";

const links = [
  { label: "메뉴", href: "#menu" },
  { label: "이야기", href: "#story" },
  { label: "공간", href: "#space" },
  { label: "지점", href: "#locations" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "bg-cream-50/85 backdrop-blur-[14px] border-b border-[var(--border)]"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1280px] flex items-center justify-between px-6 lg:px-8 py-4">
        {/* Wordmark */}
        <a href="#top" className="shrink-0 leading-none">
          <span
            className={`block text-[26px] sm:text-[30px] leading-none transition-colors ${
              scrolled ? "text-forest-800" : "text-cream-50"
            }`}
            style={{ fontFamily: "var(--font-dm-serif)" }}
          >
            Lees
          </span>
          <span
            className={`block text-[8.5px] font-semibold uppercase mt-1 transition-colors ${
              scrolled ? "text-fg-muted" : "text-cream-200"
            }`}
            style={{ letterSpacing: "0.32em" }}
          >
            Cafe · 리스카페
          </span>
        </a>

        {/* Desktop links */}
        <nav className="hidden md:flex items-center gap-9">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`group relative text-[13px] font-semibold py-2 transition-colors ${
                scrolled
                  ? "text-forest-800 hover:text-forest-600"
                  : "text-cream-50/90 hover:text-cream-50"
              }`}
              style={{ letterSpacing: "0.04em" }}
            >
              {l.label}
              <span
                className={`absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[2px] w-0 group-hover:w-5 transition-[width] duration-200 ${
                  scrolled ? "bg-forest-700" : "bg-cream-50"
                }`}
              />
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <a
          href="#locations"
          className={`hidden md:inline-flex btn btn--sm ${
            scrolled ? "btn--primary" : "btn--cream"
          }`}
        >
          지점 보기
        </a>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden flex flex-col gap-[5px] p-2 -mr-2"
          aria-label="메뉴 열기"
          aria-expanded={open}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={`block w-5 h-[2px] transition-all duration-200 ${
                scrolled || open ? "bg-forest-800" : "bg-cream-50"
              } ${
                open && i === 0 ? "rotate-45 translate-y-[7px]" : ""
              } ${open && i === 1 ? "opacity-0" : ""} ${
                open && i === 2 ? "-rotate-45 -translate-y-[7px]" : ""
              }`}
            />
          ))}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-cream-50 border-t border-[var(--border)] px-6 pb-6 pt-2">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3.5 text-[15px] font-semibold text-forest-800 border-b border-[var(--border)] last:border-0"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#locations"
            onClick={() => setOpen(false)}
            className="btn btn--primary btn--sm mt-5 w-full"
          >
            지점 보기
          </a>
        </div>
      )}
    </header>
  );
}
