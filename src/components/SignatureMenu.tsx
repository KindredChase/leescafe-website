"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { fadeInUp, stagger } from "@/lib/animations";
import { menus as defaultMenus, brand, type Menu } from "@/lib/data";

type Props = { menus?: Menu[] };

export default function SignatureMenu({ menus = defaultMenus }: Props) {
  return (
    <section id="menu" className="bg-cream-100 py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {/* Header */}
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <motion.span variants={fadeInUp} className="eyebrow">
                The Selection
              </motion.span>
              <motion.h2
                variants={fadeInUp}
                className="mt-5 text-forest-800"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(2rem, 3.8vw, 3rem)",
                  lineHeight: 1.1,
                  letterSpacing: "-0.02em",
                }}
              >
                시그니처 메뉴
              </motion.h2>
            </div>
            <motion.a
              variants={fadeInUp}
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden text-[14px] font-semibold text-forest-700 underline-offset-4 hover:underline sm:inline-flex"
            >
              전체 메뉴 보기 →
            </motion.a>
          </div>

          {/* Card grid */}
          <motion.div
            variants={stagger}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {menus.map((menu) => (
              <motion.article
                key={menu.id}
                variants={fadeInUp}
                className="lift-shadow group flex flex-col overflow-hidden rounded-[18px] bg-cream-50"
              >
                {/* Photo */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={menu.image}
                    alt={menu.name}
                    fill
                    className="object-cover transition-transform duration-[360ms] ease-[var(--ease-out)] group-hover:scale-[1.04]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {menu.tag && (
                    <span
                      className="absolute left-3 top-3 rounded-full bg-forest-800 px-3 py-1 text-[10px] font-semibold uppercase text-cream-50"
                      style={{ letterSpacing: "0.14em" }}
                    >
                      {menu.tag}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col gap-2 p-6">
                  <span
                    className="text-[10px] font-semibold uppercase text-fg-subtle"
                    style={{ letterSpacing: "0.16em" }}
                  >
                    {menu.nameEn}
                  </span>
                  <h3 className="text-[18px] font-semibold leading-snug text-forest-800">
                    {menu.name}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-fg-muted">
                    {menu.desc}
                  </p>
                </div>
              </motion.article>
            ))}
          </motion.div>

          {/* Footnote */}
          <motion.div
            variants={fadeInUp}
            className="mt-12 rounded-[18px] bg-cream-50 p-7 text-center"
            style={{ boxShadow: "var(--shadow-sm)" }}
          >
            <p className="text-[15px] leading-relaxed text-fg-muted">
              전체 메뉴 · 가격 · 시즌 메뉴는{" "}
              <a
                href="https://map.naver.com/p/search/리스카페"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-forest-700 underline underline-offset-4"
              >
                네이버 지도
              </a>{" "}
              또는{" "}
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-forest-700 underline underline-offset-4"
              >
                인스타그램 {brand.instagram}
              </a>
              에서 확인해 주세요.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
