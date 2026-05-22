"use client";

import { useState, useRef, useEffect } from "react";
import { Share2, Check } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const SHARE_DATA = {
  title: "Lees Cafe · 리스카페",
  text: "캐주얼 아메리칸 다이너 리스카페 — 판교 · 정자 · 여의도",
  url: "https://leescafe.kr/",
};

export default function ShareTrigger({ className }: { className?: string }) {
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  function showToast(message: string) {
    setToast(message);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 2400);
  }

  async function handleShare() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(SHARE_DATA);
        return;
      } catch (err) {
        // User cancelled — silent; any other error falls through to clipboard.
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SHARE_DATA.url);
      showToast("링크가 복사되었습니다");
    } catch {
      showToast("공유를 사용할 수 없습니다");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        className={className ?? "flex items-center gap-2 text-[14px] text-cream-200 transition-colors hover:text-cream-50"}
      >
        <Share2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
        공유하기
      </button>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
            className="fixed inset-x-0 bottom-6 z-[110] mx-auto flex w-fit max-w-[90vw] items-center gap-2.5 rounded-full bg-forest-800 px-5 py-3 text-[14px] font-medium text-cream-50"
            style={{ boxShadow: "var(--shadow-lg)" }}
            role="status"
            aria-live="polite"
          >
            <Check className="h-4 w-4" strokeWidth={2} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
