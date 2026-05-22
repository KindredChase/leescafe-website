"use client";

import { motion } from "framer-motion";
import { fadeInUp, stagger } from "@/lib/animations";
import { spaceFeatures } from "@/lib/data";
import { Music, Sun, Gem, Sparkles } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  music: Music,
  sun: Sun,
  gem: Gem,
  sparkles: Sparkles,
};

export default function SpaceMood() {
  return (
    <section id="space" className="bg-forest-800 py-24 text-cream-50 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {/* Header */}
          <div className="mb-16 grid gap-8 lg:grid-cols-2 lg:gap-20">
            <div>
              <motion.span variants={fadeInUp} className="eyebrow eyebrow--on-dark">
                The Space
              </motion.span>
              <motion.h2
                variants={fadeInUp}
                className="mt-5 text-cream-50"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(2rem, 3.8vw, 3rem)",
                  lineHeight: 1.12,
                  letterSpacing: "-0.02em",
                }}
              >
                경쾌한 에너지가 채우는 공간
              </motion.h2>
            </div>
            <motion.p
              variants={fadeInUp}
              className="self-end text-[17px] leading-[1.75] text-cream-200"
            >
              경쾌한 빈티지 팝과 친절한 에너지가 채우는 공간. 미국 다이너 감성의
              세심한 소품 구성과 활기찬 분위기 속에서, 낮에는 넉넉한 브런치,
              저녁에는 따뜻한 디너를 즐기세요. 어떤 시간에 와도 리스카페입니다.
            </motion.p>
          </div>

          {/* Feature cards */}
          <motion.div
            variants={stagger}
            className="grid gap-[18px] sm:grid-cols-2 lg:grid-cols-4"
          >
            {spaceFeatures.map((f) => {
              const Icon = iconMap[f.icon];
              return (
                <motion.div
                  key={f.icon}
                  variants={fadeInUp}
                  className="flex flex-col gap-4 rounded-[18px] border border-[var(--border-on-dark)] bg-[rgba(255,251,231,0.05)] p-7"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-[rgba(255,251,231,0.1)]">
                    {Icon && (
                      <Icon className="h-6 w-6 text-cream-50" strokeWidth={1.5} />
                    )}
                  </span>
                  <h3
                    className="text-cream-50"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "21px",
                      lineHeight: 1.2,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {f.title}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-cream-300">
                    {f.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
