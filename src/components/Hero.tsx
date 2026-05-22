"use client";

import { motion } from "framer-motion";
import { heroReveal, stagger } from "@/lib/animations";

export default function Hero() {
  return (
    <section
      id="top"
      className="relative min-h-[90svh] lg:min-h-[94vh] overflow-hidden bg-bark"
    >
      {/* Background photograph — portrait on mobile, landscape on desktop. */}
      <picture>
        <source media="(min-width: 768px)" srcSet="/menu/hero-main.jpg" />
        <img
          src="/menu/hero-main-mobile.jpg"
          alt="리스카페 매장 — 빈티지 LP가 걸린 벽과 김이 오르는 클램 차우더"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>

      {/* Text-protection vignettes — bottom-up on mobile, left-to-right on desktop. */}
      <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/35 to-transparent md:hidden" />
      <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-forest-900/95 via-forest-900/55 to-transparent" />
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-forest-900/45 to-transparent" />

      {/* Copy */}
      <div className="relative z-10 mx-auto flex min-h-[90svh] lg:min-h-[94vh] max-w-[1280px] items-end md:items-center px-6 lg:px-8 pb-16 pt-28 md:py-32">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="flex max-w-[600px] flex-col gap-6"
        >
          <motion.span variants={heroReveal} className="eyebrow eyebrow--on-dark">
            EST. 2020 · 판교 · 정자 · 여의도
          </motion.span>

          <motion.h1
            variants={heroReveal}
            className="text-cream-50"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.5rem, 6.4vw, 4.5rem)",
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              textWrap: "balance",
            }}
          >
            샌프란시스코의 활기가 담긴,{" "}
            <span style={{ fontFamily: "var(--font-dm-serif)" }}>American</span>{" "}
            다이너.
          </motion.h1>

          <motion.p
            variants={heroReveal}
            className="max-w-[440px] text-[17px] leading-relaxed text-cream-200"
          >
            판교 · 정자 · 여의도에서 만나는 아낌없이 담아낸, 넉넉하고 따뜻한 미
            서부식 한 끼.
          </motion.p>

          <motion.div variants={heroReveal} className="mt-2 flex flex-wrap gap-3">
            <a href="#menu" className="btn btn--cream btn--lg">
              메뉴 보기
            </a>
            <a href="#story" className="btn btn--ghost-light btn--lg">
              우리 이야기
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
