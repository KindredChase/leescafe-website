"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/** 통! 제자리에서 튀어 오르는 움직임. 접시 · 컵 · 글자가 같은 몸짓을 쓴다. */
export const hop = (el: Element | null, up = 44, tilt = 4) => {
  if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate(
    [
      { transform: "none", easing: "ease-in" },
      { transform: "scale(1.05,.92)", offset: 0.12, easing: "cubic-bezier(.2,.8,.4,1)" },
      { transform: `translateY(${-up}px) rotate(${tilt}deg)`, offset: 0.4, easing: "cubic-bezier(.6,0,.9,.5)" },
      { transform: "scale(1.04,.94)", offset: 0.66, easing: "cubic-bezier(.2,.8,.4,1)" },
      { transform: `translateY(${-up * 0.22}px)`, offset: 0.8, easing: "ease-in" },
      { transform: "none" },
    ],
    { duration: 600, composite: "add" },
  );
};

/** 화면에 들어온 [data-drop]은 떨어져 앉고, 누른 [data-hop]은 튄다. */
export default function Motion() {
  const path = usePathname();
  const first = useRef(path);

  /* 미뤄 놓은 구역을 화면이 다 뜬 뒤 하나씩 놓는다. 한꺼번에 놓으면 느린 휴대폰이 잠깐 멈춘다.
     고르는 말은 site.css의 '미뤄 놓기'와 같아야 한다. */
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.laid !== undefined) return;
    const rest = [...document.querySelectorAll<HTMLElement>("main > section ~ section, .board section, .foot")];
    let timer = 0;
    const next = () => {
      const el = rest.shift();
      if (!el) return void (html.dataset.laid = "");
      el.style.contentVisibility = "visible";
      timer = window.setTimeout(next, 60);
    };
    const start = () => void (timer = window.setTimeout(next, 300));
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("load", start);
    };
  }, []);

  /* 다른 쪽으로 옮겨 갈 때는 미루지 않는다. 본문보다 먼저 돌아야 '#자리'로 정확히 내려간다(layout에서 main 앞에 둔다). */
  useLayoutEffect(() => {
    if (path !== first.current) document.documentElement.dataset.laid = "";
  }, [path]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    document.querySelectorAll("[data-drop]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    let tilt = 4;
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest?.("[data-hop]");
      if (!el) return;
      tilt = -tilt;
      hop(el.querySelector("[data-hop-body]") ?? el, el.hasAttribute("data-hop-small") ? 12 : 34, tilt);
    };
    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
  return null;
}
