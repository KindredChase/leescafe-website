"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Share, Plus, MoreVertical, MonitorDown } from "lucide-react";

const STORAGE_KEY = "leescafe-install-dismissed";
const SESSION_KEY = "leescafe-install-session";
export const OPEN_EVENT = "lees:open-install-guide";

type Platform = "ios" | "android" | "desktop" | "other";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "other";
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/(Win|Mac|Linux|CrOS)/i.test(ua)) return "desktop";
  return "other";
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export default function InstallGuide() {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>("other");
  const [bip, setBip] = useState<BIPEvent | null>(null);
  const [neverAgain, setNeverAgain] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());

    const onBip = (e: Event) => {
      e.preventDefault();
      setBip(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);

    const onOpen = () => {
      setNeverAgain(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);

    let timer: ReturnType<typeof setTimeout> | undefined;
    const dismissedPermanently = localStorage.getItem(STORAGE_KEY) === "1";
    const dismissedThisSession = sessionStorage.getItem(SESSION_KEY) === "1";
    if (!dismissedPermanently && !dismissedThisSession && !isStandalone()) {
      timer = setTimeout(() => setOpen(true), 2200);
    }

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleClose() {
    if (neverAgain) {
      localStorage.setItem(STORAGE_KEY, "1");
    } else {
      sessionStorage.setItem(SESSION_KEY, "1");
    }
    setOpen(false);
  }

  async function handleInstall() {
    if (!bip) return;
    try {
      await bip.prompt();
      const choice = await bip.userChoice;
      if (choice.outcome === "accepted") {
        localStorage.setItem(STORAGE_KEY, "1");
      }
    } finally {
      setBip(null);
      setOpen(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="install-backdrop"
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 px-0 sm:items-center sm:px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            className="relative w-full max-w-[460px] overflow-hidden rounded-t-[22px] bg-cream-50 sm:rounded-[22px]"
            style={{ boxShadow: "var(--shadow-lg)" }}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="닫기"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-cream-100 hover:text-forest-800"
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>

            <div className="px-7 pt-9 pb-1 text-center">
              <div className="mx-auto h-16 w-16 overflow-hidden rounded-[16px]" style={{ boxShadow: "var(--shadow-md)" }}>
                <Image
                  src="/icons/icon-192.png"
                  alt="리스카페"
                  width={128}
                  height={128}
                  className="h-full w-full object-cover"
                />
              </div>
              <h2
                id="install-guide-title"
                className="mt-5 text-forest-800"
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "22px",
                  lineHeight: 1.28,
                  letterSpacing: "-0.01em",
                }}
              >
                리스카페를 홈 화면에 추가하세요
              </h2>
              <p className="mx-auto mt-2.5 max-w-[320px] text-[14px] leading-relaxed text-fg-muted">
                메뉴·영업시간·지점 정보에 한 번에 빠르게 접속하실 수 있습니다.
              </p>
            </div>

            <div className="px-7 pb-6 pt-6">
              <InstructionBlock platform={platform} hasBip={!!bip} onInstall={handleInstall} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 bg-cream-100 px-6 py-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-fg-muted">
                <input
                  type="checkbox"
                  checked={neverAgain}
                  onChange={(e) => setNeverAgain(e.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-forest-800"
                />
                다시 보지 않기
              </label>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full px-5 py-2 text-[14px] font-semibold text-forest-800 transition-colors hover:bg-forest-800/10"
              >
                닫기
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Step({
  n,
  icon,
  children,
}: {
  n: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-800 text-[12px] font-bold text-cream-50">
        {n}
      </span>
      <span className="flex flex-1 items-center gap-2 pt-[3px] text-[14px] leading-relaxed text-forest-800">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-forest-800/8 text-forest-800">
          {icon}
        </span>
        <span>{children}</span>
      </span>
    </li>
  );
}

function InstructionBlock({
  platform,
  hasBip,
  onInstall,
}: {
  platform: Platform;
  hasBip: boolean;
  onInstall: () => void;
}) {
  if (platform === "android" && hasBip) {
    return (
      <button
        type="button"
        onClick={onInstall}
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-forest-800 py-3.5 text-[15px] font-semibold text-cream-50 transition-colors hover:bg-forest-700"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        <Plus className="h-5 w-5" strokeWidth={2} />
        지금 홈 화면에 추가하기
      </button>
    );
  }
  if (platform === "ios") {
    return (
      <ol className="flex flex-col gap-3.5">
        <Step n={1} icon={<Share className="h-4 w-4" strokeWidth={1.7} />}>
          하단 <span className="font-semibold">공유</span> 버튼을 누르세요
        </Step>
        <Step n={2} icon={<Plus className="h-4 w-4" strokeWidth={1.7} />}>
          <span className="font-semibold">&apos;홈 화면에 추가&apos;</span>를 선택하세요
        </Step>
      </ol>
    );
  }
  if (platform === "android") {
    return (
      <ol className="flex flex-col gap-3.5">
        <Step n={1} icon={<MoreVertical className="h-4 w-4" strokeWidth={1.7} />}>
          브라우저 우상단 <span className="font-semibold">메뉴(⋮)</span>를 누르세요
        </Step>
        <Step n={2} icon={<Plus className="h-4 w-4" strokeWidth={1.7} />}>
          <span className="font-semibold">&apos;홈 화면에 추가&apos;</span>를 선택하세요
        </Step>
      </ol>
    );
  }
  return (
    <ol className="flex flex-col gap-3.5">
      <Step n={1} icon={<MonitorDown className="h-4 w-4" strokeWidth={1.7} />}>
        Chrome/Edge 주소창 오른쪽의 <span className="font-semibold">설치 아이콘</span>을 누르세요
      </Step>
      <Step n={2} icon={<Plus className="h-4 w-4" strokeWidth={1.7} />}>
        <span className="font-semibold">&apos;설치&apos;</span>를 선택하세요
      </Step>
    </ol>
  );
}
