"use client";

import { useState } from "react";

export default function LoginForm() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setSaid("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        location.href = "/admin";
        return;
      }
      setSaid("비밀번호가 맞지 않아요.");
    } catch {
      setSaid("인터넷 연결을 확인하고 다시 눌러 주세요.");
    }
    setBusy(false);
  };

  return (
    <form onSubmit={onSubmit}>
      <label className="ad-field">
        <span>비밀번호</span>
        <input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </label>
      <button type="submit" className="ad-save" disabled={busy || !password}>
        들어가기
      </button>
      <p className="ad-said is-bad" role="alert">
        {said}
      </p>
    </form>
  );
}
