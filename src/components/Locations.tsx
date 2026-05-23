"use client";

import { motion } from "framer-motion";
import { fadeInUp, stagger } from "@/lib/animations";
import { locations as defaultLocations, visitGuide, type Location } from "@/lib/data";
import { MapPin, Clock, Car, Users, Utensils, Building } from "lucide-react";

const guideIcons: Record<string, React.ElementType> = {
  clock: Clock,
  users: Users,
  building: Building,
  utensils: Utensils,
};

const badgeStyle: Record<string, string> = {
  "본점": "bg-forest-800 text-cream-50",
  "New": "bg-honey text-espresso",
};

type Props = { locations?: Location[] };

export default function Locations({ locations = defaultLocations }: Props) {
  return (
    <section id="locations" className="bg-cream-50 py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
        >
          {/* Header */}
          <div className="mb-12 text-center">
            <motion.span
              variants={fadeInUp}
              className="eyebrow eyebrow--center"
            >
              Visit Us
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
              세 곳에서 만나는 리스카페
            </motion.h2>
          </div>

          {/* Location cards */}
          <motion.div
            variants={stagger}
            className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {locations.map((loc) => (
              <motion.div
                key={loc.id}
                variants={fadeInUp}
                className="lift-card flex flex-col rounded-[18px] border border-[var(--border)] bg-cream-50 p-7"
              >
                {/* Badge + name */}
                <div className="mb-1 flex items-center gap-2.5">
                  <h3
                    className="text-forest-800"
                    style={{
                      fontFamily: "var(--font-display)",
                      fontSize: "24px",
                      letterSpacing: "-0.015em",
                    }}
                  >
                    {loc.name}
                  </h3>
                  {loc.badge && (
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${
                        badgeStyle[loc.badge] || "bg-forest-100 text-forest-800"
                      }`}
                      style={{ letterSpacing: "0.12em" }}
                    >
                      {loc.badge}
                    </span>
                  )}
                </div>
                <p className="mb-5 text-[14px] text-fg-muted">{loc.desc}</p>

                {/* Info rows */}
                <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-5">
                  <div className="flex items-start gap-2.5 text-[14px] text-fg-muted">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-forest-600"
                      strokeWidth={1.5}
                    />
                    <span>{loc.address}</span>
                  </div>
                  <div className="flex items-start gap-2.5 text-[14px] text-fg-muted">
                    <Clock
                      className="mt-0.5 h-4 w-4 shrink-0 text-forest-600"
                      strokeWidth={1.5}
                    />
                    <div>
                      <span>{loc.hours}</span>
                      {loc.hoursNote && (
                        <span className="mt-0.5 block text-[12px] text-fg-subtle">
                          {loc.hoursNote}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 text-[14px] text-fg-muted">
                    <Car
                      className="mt-0.5 h-4 w-4 shrink-0 text-forest-600"
                      strokeWidth={1.5}
                    />
                    <span>{loc.parking}</span>
                  </div>
                </div>

                {/* Feature chips */}
                <div className="my-5 flex flex-wrap gap-2">
                  {loc.features.map((f) => (
                    <span
                      key={f}
                      className="rounded-full bg-cream-100 px-3 py-1 text-[12px] text-forest-700"
                    >
                      {f}
                    </span>
                  ))}
                </div>

                {/* Directions */}
                <a
                  href={loc.naverUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost btn--sm mt-auto w-full"
                >
                  네이버 지도에서 길찾기
                </a>
              </motion.div>
            ))}
          </motion.div>

          {/* Visit guide */}
          <motion.div
            variants={fadeInUp}
            className="mt-14 rounded-[18px] bg-cream-100 p-8 lg:p-12"
          >
            <span className="eyebrow">Before You Visit</span>
            <h3
              className="mb-9 mt-5 text-forest-800"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "26px",
                letterSpacing: "-0.015em",
              }}
            >
              매장 이용 및 대기 안내
            </h3>
            <div className="grid gap-7 sm:grid-cols-2">
              {visitGuide.map((g, i) => {
                const Icon = guideIcons[g.icon] || Clock;
                return (
                  <div key={i} className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-cream-50">
                      <Icon
                        className="h-[18px] w-[18px] text-forest-700"
                        strokeWidth={1.5}
                      />
                    </span>
                    <div>
                      <p className="mb-1 text-[15px] font-semibold text-forest-800">
                        {g.title}
                      </p>
                      <p className="text-[14px] leading-relaxed text-fg-muted">
                        {g.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
