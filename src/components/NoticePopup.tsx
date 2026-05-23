"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import type { Notice } from "@/lib/dataLive";

type Props = { notices: Notice[] };

function dismissKey(n: Notice): string {
  return `lc-notice-dismissed:${n.id}:${n.updatedAt}`;
}

export default function NoticePopup({ notices }: Props) {
  const [shown, setShown] = useState<Notice | null>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    if (!notices || notices.length === 0) return;
    if (typeof window === "undefined") return;
    const pick = notices.find((n) => {
      if (n.important) return true;
      try {
        return localStorage.getItem(dismissKey(n)) == null;
      } catch {
        return true;
      }
    });
    if (!pick) return;
    const t = setTimeout(() => setShown(pick), 400);
    return () => clearTimeout(t);
  }, [notices]);

  function close() {
    if (!shown) return;
    if (dontShowAgain && !shown.important) {
      try {
        localStorage.setItem(dismissKey(shown), String(Date.now()));
      } catch {}
    }
    setShown(null);
  }

  return (
    <AnimatePresence>
      {shown && (
        <motion.div
          key={shown.id}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(7,71,1,0.45)] px-4 pb-6 pt-12 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={shown.title}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 28, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 28, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-[22px] bg-cream-50 p-7 shadow-[var(--shadow-md)]"
          >
            <button
              aria-label="닫기"
              onClick={close}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-fg-muted hover:bg-cream-100"
            >
              <X className="h-4 w-4" strokeWidth={1.7} />
            </button>

            {shown.important && (
              <span
                className="mb-3 inline-block rounded-full bg-honey px-2.5 py-1 text-[10px] font-semibold uppercase text-espresso"
                style={{ letterSpacing: "0.14em" }}
              >
                Notice
              </span>
            )}

            <h2
              className="text-forest-800 pr-6"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "22px",
                lineHeight: 1.25,
                letterSpacing: "-0.015em",
              }}
            >
              {shown.title}
            </h2>

            {shown.body && (
              <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.65] text-fg-muted">
                {shown.body}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              {!shown.important ? (
                <label className="flex items-center gap-2 text-[13px] text-fg-muted">
                  <input
                    type="checkbox"
                    checked={dontShowAgain}
                    onChange={(e) => setDontShowAgain(e.target.checked)}
                  />
                  다시 보지 않기
                </label>
              ) : (
                <span />
              )}
              <button onClick={close} className="btn btn--primary btn--sm">
                닫기
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
