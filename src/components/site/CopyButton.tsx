"use client";

import { useState } from "react";

export default function CopyButton({ text, children }: { text: string; children: React.ReactNode }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 2400);
    } catch {
      window.prompt("길게 눌러 복사하세요", text);
    }
  };
  return (
    <button type="button" className="link-btn" onClick={copy}>
      <span aria-live="polite">{done ? "복사했어요" : children}</span>
    </button>
  );
}
