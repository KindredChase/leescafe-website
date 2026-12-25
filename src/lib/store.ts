"use client";

import { useSyncExternalStore } from "react";
import { kstNow, type Now } from "./shop";

/**
 * 브라우저에만 있는 값(저장해 둔 지점, 담은 접시, 시계, 낮/밤)을 읽는 한 가지 방법.
 * 서버에서는 null이고, 화면이 살아난 뒤 진짜 값으로 바뀐다.
 */
type Area = "localStorage" | "sessionStorage";
const EVENT = "lees-store";
const memory = new Map<string, string>(); // 저장이 막힌 브라우저에서도 이 창 안에서는 돌아가게

const subscribe = (f: () => void) => {
  window.addEventListener(EVENT, f);
  window.addEventListener("storage", f);
  return () => {
    window.removeEventListener(EVENT, f);
    window.removeEventListener("storage", f);
  };
};

export const read = (key: string, area: Area = "localStorage"): string | null => {
  try {
    return window[area].getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
};

export const write = (key: string, value: string, area: Area = "localStorage") => {
  try {
    window[area].setItem(key, value);
  } catch {
    memory.set(key, value);
  }
  window.dispatchEvent(new Event(EVENT));
};

const nothing = () => null;
export const useStored = (key: string, area?: Area) => useSyncExternalStore(subscribe, () => read(key, area), nothing);

/** 주소에 붙은 값: /menu?at=pangyo → "pangyo" */
export const asked = (name: string) => new URLSearchParams(window.location.search).get(name);
export const useAsked = (name: string) => useSyncExternalStore(subscribe, () => asked(name), nothing);

/* ── 시계: 분이 바뀔 때만 새로 그린다 ─────────────────────── */
let current: Now | null = null;
const readNow = () => {
  const n = kstNow();
  if (!current || current.min !== n.min || current.ymd !== n.ymd) current = n;
  return current;
};
const everyMinute = (f: () => void) => {
  const t = window.setInterval(f, 20_000);
  document.addEventListener("visibilitychange", f);
  return () => {
    window.clearInterval(t);
    document.removeEventListener("visibilitychange", f);
  };
};
export const useNow = () => useSyncExternalStore<Now | null>(everyMinute, readNow, nothing);

/* ── 낮 · 밤: <html data-time> 하나가 정본 ────────────────── */
export type Time = "day" | "night";
const readTime = (): Time => (document.documentElement.dataset.time === "night" ? "night" : "day");
export const useTime = () => useSyncExternalStore<Time | null>(subscribe, readTime, nothing);
export const setTime = (t: Time) => {
  document.documentElement.dataset.time = t;
  window.dispatchEvent(new Event(EVENT));
};
