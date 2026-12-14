"use client";

import { useEffect } from "react";

export default function SpaceMotion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const visited = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("space-arrived");
        observer.unobserve(entry.target);
      }
    }, { threshold: .09, rootMargin: "0px 0px -15px 0px" });
    const scan = () => {
      document.querySelectorAll("main > section:not(#home):not(#projects) h2").forEach(el => {
        if (visited.has(el)) return;
        visited.add(el);
        const rect = el.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 0) return;
        el.classList.add("space-pending");
        observer.observe(el);
      });
    };
    scan();
    const changes = new MutationObserver(scan);
    const main = document.querySelector("main");
    if (main) changes.observe(main, { childList: true, subtree: true });
    const fine = matchMedia("(pointer: fine)");
    let raf = 0, x = 0, y = 0;
    const move = (event: PointerEvent) => {
      if (!fine.matches) return;
      x = event.clientX; y = event.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--space-x", x + "px");
        document.documentElement.style.setProperty("--space-y", y + "px");
        raf = 0;
      });
    };
    window.addEventListener("pointermove", move, {passive: true});
    return () => {
      observer.disconnect(); changes.disconnect(); cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.querySelectorAll(".space-pending, .space-arrived").forEach(el => el.classList.remove("space-pending", "space-arrived"));
    };
  }, []);
  return <div className="space-pointer-glow" aria-hidden="true" />;
}
