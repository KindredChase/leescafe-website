"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/shop";

type InstallEvent = Event & { prompt: () => Promise<void> };

/** 친구에게 보내기 · 홈 화면에 추가. 부를 때만 나온다. */
export default function FootTools() {
  const [ask, setAsk] = useState<InstallEvent | null>(null);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const on = (e: Event) => {
      e.preventDefault();
      setAsk(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "리스카페", text: "Brunch? Yes. Dinner? ALSO YES!", url: SITE });
        return;
      } catch (e) {
        if ((e as DOMException).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(SITE);
      setSaid("주소를 복사했어요.");
    } catch {
      setSaid(`이 주소를 보내 주세요: ${SITE}`);
    }
  };

  const install = async () => {
    if (ask) {
      await ask.prompt();
      setAsk(null);
      return;
    }
    setSaid(
      /iPad|iPhone|iPod/.test(navigator.userAgent)
        ? "사파리의 공유 단추를 누르고 ‘홈 화면에 추가’를 고르세요."
        : "브라우저 메뉴를 열고 ‘홈 화면에 추가’나 ‘앱 설치’를 고르세요.",
    );
  };

  return (
    <>
      <button type="button" className="link-btn" onClick={share}>
        친구에게 보내기
      </button>
      <button type="button" className="link-btn" onClick={install}>
        홈 화면에 추가
      </button>
      <span className="foot-said" role="status">
        {said}
      </span>
    </>
  );
}
