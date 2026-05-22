"use client";

import { Smartphone } from "lucide-react";
import { OPEN_EVENT } from "./InstallGuide";

export default function InstallTrigger({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      className={className ?? "flex items-center gap-2 text-[14px] text-cream-200 transition-colors hover:text-cream-50"}
    >
      <Smartphone className="h-4 w-4 shrink-0" strokeWidth={1.5} />
      홈 화면에 추가
    </button>
  );
}
