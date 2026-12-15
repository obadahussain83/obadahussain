"use client";

import { useEffect, useRef, type RefObject } from "react";
import { motion, type MotionValue } from "framer-motion";

type Props = {
  imgRef: RefObject<HTMLImageElement>;
  photoRef: RefObject<HTMLDivElement>;
  scroll: MotionValue<number>;
  x: MotionValue<number>;
};
type Star = { x: number; y: number; dx: number; dy: number; r: number; a: number; phase: number; threshold: number };
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const noise = (n: number) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };

export default function PortraitDissolve({ imgRef, photoRef, scroll, x }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current, canvas = canvasRef.current, img = imgRef.current, photo = photoRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !img || !photo || !ctx) return;
    photo.classList.remove("hero-photo-pending");
    photo.style.opacity = "1";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stars: Star[] = [], w = 0, h = 0, dpr = 1, raf = 0;
    let start = 0, current = 0, intro = false, ready = false;
    let pointer: {x: number; y: number} | null = null;
    const goal = () => clamp((scroll.get() - 0.07) / 0.77);

    function build() {
      if (!canvas || !host || !img || !ctx || !img.naturalWidth) return;
      w = canvas.clientWidth; h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const fit = Math.min(host.clientWidth / img.naturalWidth, host.clientHeight / img.naturalHeight);
      const dw = img.naturalWidth * fit, dh = img.naturalHeight * fit;
      const left = (w - dw) / 2, top = h - dh;
      const step = w < 520 ? 5.8 : 4.4;
      const sample = document.createElement("canvas");
      sample.width = Math.max(1, Math.ceil(dw / step));
      sample.height = Math.max(1, Math.ceil(dh / step));
      const s = sample.getContext("2d", { willReadFrequently: true });
      if (!s) return;
      s.drawImage(img, 0, 0, sample.width, sample.height);
      const data = s.getImageData(0, 0, sample.width, sample.height).data;
      stars = [];
      for (let j = 0; j < sample.height; j++) for (let i = 0; i < sample.width; i++) {
        const n = j * sample.width + i;
        if (data[n * 4 + 3] < 100 || noise(n + 3) < 0.32) continue;
        const px = left + (i + noise(n + 5)) * step, py = top + (j + noise(n + 7)) * step;
        const side = px < w / 2 ? -1 : 1;
        stars.push({ x: px, y: py, dx: side * (30 + noise(n + 9) * 155), dy: -32 - noise(n + 11) * 190,
          r: .36 + noise(n + 17) ** 3 * 1.55, a: .55 + noise(n + 19) * .45, phase: noise(n + 21) * 6.28, threshold: clamp(.08 + .78 * (1 - j / sample.height) + (noise(n + 23) - .5) * .19) });
      }
      ready = stars.length > 0;
    }

    function tick(now: number) {
      raf = 0;
      if (!ctx || !canvas || !photo || !ready) return;
      const target = goal();
      const time = clamp((now - start) / 1750);
      const desired = intro ? Math.max(target, (1 - time) ** 1.5) : target;
      if (intro && time >= 1) intro = false;
      current += (desired - current) * .17;
      if (Math.abs(desired - current) < .002) current = desired;
      const p = current;
      // Reveal the actual photo along a soft upward-moving edge, not a whole-image fade.
      const edge = p * 124 - 12;
      const mask = p < .002 ? "" : `linear-gradient(to top, transparent ${edge - 13}%, #000 ${edge + 13}%)`;
      photo.style.maskImage = mask;
      photo.style.webkitMaskImage = mask;
      photo.style.opacity = p > .985 ? "0" : "1";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const light = document.documentElement.dataset.theme === "light";
      const alpha = p > .002 && p < .999 ? 1 : 0;
      if (alpha > .003) {
        ctx.fillStyle = light ? "#66758c" : "#e7edf8";
        for (const star of stars) {
          const age = (p - star.threshold + .12) / .56;
          if (age <= 0 || age >= 1) continue;
          const drift = age ** .8;
          let sx = star.x + star.dx * drift * .72 + Math.sin(star.phase + age * 6 + now * .0018) * drift * 33 + drift * 34;
          let sy = star.y + star.dy * drift + Math.cos(star.phase + now * .0014) * drift * 18;
          if (pointer) {
            const dx = sx - pointer.x, dy = sy - pointer.y, dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 85) { const f = (1 - dist / 85) * 19; sx += dx / dist * f; sy += dy / dist * f; }
          }
          ctx.globalAlpha = star.a * Math.min(1, age * 8) * (1 - age) ** .65 * (.84 + .16 * Math.sin(now * .003 + star.phase));
          ctx.beginPath(); ctx.arc(sx, sy, star.r, 0, Math.PI * 2); ctx.fill();
          if (star.r > 1.47) {
            ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = .7; ctx.globalAlpha *= .7;
            ctx.beginPath(); ctx.moveTo(sx - star.r * 2.8, sy); ctx.lineTo(sx + star.r * 2.8, sy);
            ctx.moveTo(sx, sy - star.r * 3.3); ctx.lineTo(sx, sy + star.r * 3.3); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      if (!document.hidden && (intro || Math.abs(desired - current) > .002 || (p > .01 && p < .985))) kick();
    }
    function kick() { if (!raf && ready) raf = requestAnimationFrame(tick); }
    function load() {
      try { build(); } catch { return; }
      if (!ready) return;
      intro = goal() < .03 && performance.now() < 3000;
      start = performance.now(); current = intro ? 1 : goal();
      kick();
    }
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); pointer = {x:e.clientX-r.left,y:e.clientY-r.top}; if (current > .01) kick(); };
    const leave = () => { pointer = null; if (current > .01) kick(); };
    const resize = new ResizeObserver(() => { try { build(); kick(); } catch { photo.style.opacity = "1"; } });
    resize.observe(host);
    const stop = scroll.on("change", kick);
    document.addEventListener("visibilitychange", kick);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerleave", leave);
    if (img.complete && img.naturalWidth) load(); else img.addEventListener("load", load, { once: true });
    return () => {
      cancelAnimationFrame(raf); resize.disconnect(); stop(); document.removeEventListener("visibilitychange", kick);
      img.removeEventListener("load", load); window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerleave", leave); photo.style.opacity = "1"; photo.style.maskImage = ""; photo.style.webkitMaskImage = "";
    };
  }, [imgRef, photoRef, scroll]);

  return (
    <div ref={hostRef} aria-hidden="true" className="hero-stage-photo-box hero-stage-photo-fx pointer-events-none absolute bottom-0 z-10">
      <motion.div style={{ x }} className="relative h-full w-full"><canvas ref={canvasRef} /></motion.div>
    </div>
  );
}
