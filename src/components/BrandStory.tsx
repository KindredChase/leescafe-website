"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInUp, stagger } from "@/lib/animations";
import { brand } from "@/lib/data";

export default function BrandStory() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream-50 py-24 lg:py-32">
      {/* Botanical accent — sits low-opacity behind the content. */}
      <Image
        src="/brand/leaves-right.png"
        alt=""
        aria-hidden
        width={420}
        height={420}
        className="pointer-events-none absolute -right-16 top-10 w-64 opacity-[0.18] select-none lg:w-96"
      />

      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20"
        >
          {/* Left — story copy */}
          <div>
            <motion.span variants={fadeInUp} className="eyebrow">
              리스카페 이야기
            </motion.span>

            <motion.h2
              variants={fadeInUp}
              className="mt-5 text-forest-800"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 3.8vw, 3rem)",
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
                textWrap: "balance",
              }}
            >
              백현동 골목에서 시작된 이야기
            </motion.h2>

            <div className="mt-7 flex flex-col gap-5">
              <motion.p variants={fadeInUp} className="text-[17px] leading-[1.75] text-fg-muted">
                2020년 판교 백현동 작은 골목에서 시작한 캐주얼 아메리칸 다이너.
                뉴잉글랜드 클램 차우더부터 샌프란시스코 갈릭 누들, 이탈리안-아메리칸
                라자냐까지 — 미국 각지의 맛을 한 공간에 담았습니다.
              </motion.p>
              <motion.p variants={fadeInUp} className="text-[17px] leading-[1.75] text-fg-muted">
                경쾌한 빈티지 팝과 친절한 에너지가 채우는 공간에서, 아낌없이 담아낸
                넉넉한 한 접시를 대접합니다. 모든 메인 디쉬는 일반적인 1인분 기준을
                넉넉히 넘는 양으로 나옵니다.
              </motion.p>
              <motion.p variants={fadeInUp} className="text-[17px] leading-[1.75] text-fg-muted">
                시끌벅적하고 활기찬 다이너 분위기 속에서 미국 서부의 에너지를
                느껴보세요. 리스카페에 한 번 오시면, 또 오게 됩니다.
              </motion.p>
            </div>
          </div>

          {/* Right — pull quote */}
          <motion.figure
            variants={fadeInUp}
            className="flex min-h-[340px] flex-col justify-center rounded-[18px] bg-forest-800 p-10 lg:p-14"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            <span
              aria-hidden
              className="block text-forest-100"
              style={{
                fontFamily: "var(--font-dm-serif)",
                fontSize: "84px",
                lineHeight: 0.1,
                height: "44px",
              }}
            >
              &ldquo;
            </span>
            <blockquote
              className="text-cream-50"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.5rem, 2.4vw, 2rem)",
                lineHeight: 1.4,
                letterSpacing: "-0.01em",
                textWrap: "balance",
              }}
            >
              웨이팅이 아깝지 않은 확실한 맛. 첫 방문 이후 자연스럽게 단골이
              되었습니다.
            </blockquote>
            <figcaption className="mt-7 border-t border-[var(--border-on-dark)] pt-5">
              <span className="eyebrow eyebrow--on-dark">정자점 방문 손님</span>
            </figcaption>
          </motion.figure>
        </motion.div>

        {/* Instagram line */}
        <motion.p
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mt-14 text-[15px] text-fg-subtle"
        >
          매장 소식과 시즌 메뉴는{" "}
          <a
            href={brand.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-forest-700 underline underline-offset-4"
          >
            인스타그램 {brand.instagram}
          </a>
          에서 만나보세요.
        </motion.p>
      </div>
    </section>
  );
}
