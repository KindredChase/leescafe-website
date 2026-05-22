"use client";

import Image from "next/image";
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

type Feature = (typeof spaceFeatures)[number];

function PhotoCard({
  feature,
  sizes,
  priority,
  large,
}: {
  feature: Feature;
  sizes: string;
  priority?: boolean;
  large?: boolean;
}) {
  const Icon = iconMap[feature.icon];
  return (
    <motion.figure
      variants={fadeInUp}
      className="group relative aspect-[4/3] overflow-hidden rounded-[18px] border border-[var(--border-on-dark)] bg-forest-900 lg:aspect-auto lg:h-full"
    >
      <Image
        src={feature.image}
        alt={feature.title}
        fill
        priority={priority}
        sizes={sizes}
        className="object-cover transition-transform duration-[520ms] ease-[var(--ease-out)] group-hover:scale-[1.045]"
      />
      {/* Bottom scrim so the caption stays legible over any photo. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/25 to-transparent" />

      <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-6 lg:p-7">
        <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[rgba(255,251,231,0.12)] backdrop-blur-sm">
          {Icon && <Icon className="h-5 w-5 text-cream-50" strokeWidth={1.5} />}
        </span>
        <h3
          className="mt-1 text-cream-50"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: large ? "clamp(1.4rem, 2.4vw, 1.85rem)" : "20px",
            lineHeight: 1.2,
            letterSpacing: "-0.01em",
          }}
        >
          {feature.title}
        </h3>
        <p
          className={`leading-relaxed text-cream-200 ${
            large ? "text-[15px] max-w-[34ch]" : "text-[13.5px]"
          }`}
        >
          {feature.desc}
        </p>
      </figcaption>
    </motion.figure>
  );
}

export default function SpaceMood() {
  const [hero, brunch, detail, dinner] = spaceFeatures;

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

          {/* Editorial photo collage — one hero frame + three supporting frames. */}
          <motion.div
            variants={stagger}
            className="grid gap-[18px] lg:h-[640px] lg:grid-cols-[1.4fr_1fr]"
          >
            <PhotoCard
              feature={hero}
              large
              priority
              sizes="(max-width: 1024px) 100vw, 52vw"
            />

            <motion.div
              variants={stagger}
              className="grid gap-[18px] lg:grid-rows-[1.12fr_1fr]"
            >
              <PhotoCard
                feature={brunch}
                sizes="(max-width: 1024px) 100vw, 38vw"
              />
              <motion.div
                variants={stagger}
                className="grid gap-[18px] sm:grid-cols-2"
              >
                <PhotoCard
                  feature={detail}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 19vw"
                />
                <PhotoCard
                  feature={dinner}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 19vw"
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
