"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/context/AppProviders";

type Star = { x: number; y: number; z: number; size: number; glow: number; phase: number };

export default function SpaceBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useApp();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 1, h = 1, focal = 1, frame = 0, previous = 0;
    let lastPaint = 0;
    let scroll = window.scrollY, impulse = 0, px = 0, py = 0, dx = 0, dy = 0;
    let stars: Star[] = [];
    let distant: { x: number; y: number; a: number; r: number; phase: number }[] = [];
    const light = theme === "light";
    const spawn = (depth: number): Star => ({
      x: (Math.random() - .5) * w * 2.4,
      y: (Math.random() - .5) * h * 2.4,
      z: depth, size: .45 + Math.random() * 1.1,
      glow: .22 + Math.random() * .76, phase: Math.random() * 6.28,
    });
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      focal = Math.max(w, h) * .63;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(540, Math.max(180, Math.round(w * h / 3300)));
      stars = Array.from({length: count}, () => spawn(.18 + Math.random() * .82));
      distant = Array.from({length: Math.round(count * .46)}, () => ({
        x: Math.random() * w, y: Math.random() * h, a: .10 + Math.random() * .36,
        r: .3 + Math.random() * .38, phase: Math.random() * 6.28,
      }));
    }
    const onScroll = () => {
      const next = window.scrollY;
      impulse = Math.max(-1.2, Math.min(1.8, impulse + (next - scroll) / 220));
      scroll = next;
    };
    const onMove = (e: PointerEvent) => {
      px = (e.clientX / w - .5) * 56;
      py = (e.clientY / h - .5) * 42;
    };
    const reset = () => { px = 0; py = 0; };
    const tint = light ? "50,57,66" : "240,243,255";
    function draw(now: number, dt: number) {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      dx += (px - dx) * .055; dy += (py - dy) * .055;
      const cx = w * .5 + dx, cy = h * .46 + dy;
      const speed = reduce.matches ? .010 : .065 + impulse * .33;
      const t = now / 1000;
      for (const s of distant) {
        const a = s.a * (.8 + .2 * Math.sin(t * 1.2 + s.phase)) * (light ? .55 : 1);
        ctx.fillStyle = "rgba(" + tint + "," + a + ")";
        ctx.beginPath(); ctx.arc(s.x - dx * .11, s.y - dy * .11, s.r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const old = s.z;
        s.z -= speed * dt;
        if (s.z < .035 || s.z > 1.2) { stars[i] = spawn(speed > 0 ? 1 : .08); continue; }
        const k = .58 / s.z;
        const x = cx + s.x * k, y = cy + s.y * k;
        if (x < -35 || x > w + 35 || y < -35 || y > h + 35) {
          if (speed > 0) stars[i] = spawn(1);
          continue;
        }
        const depth = 1 - Math.min(1, s.z);
        const r = Math.min(2.5, s.size * (.46 + depth * 1.25));
        const a = Math.min(.95, s.glow * (.38 + depth * .70)) * (light ? .50 : 1);
        if (Math.abs(impulse) > .08 && !reduce.matches) {
          const trail = Math.max(.035, old + speed * Math.min(.11, dt * 4));
          ctx.strokeStyle = "rgba(" + tint + "," + a * .58 + ")";
          ctx.lineWidth = Math.max(.45, r * .85);
          ctx.beginPath(); ctx.moveTo(cx + s.x * .58 / trail, cy + s.y * .58 / trail); ctx.lineTo(x, y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(" + tint + "," + a + ")";
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      impulse *= Math.pow(.07, dt);
    }
    function tick(now: number) {
      const dt = previous ? Math.min(.05, (now - previous) / 1000) : .016;
      previous = now;
      if (!reduce.matches && now - lastPaint >= (w < 760 ? 30 : 15)) { draw(now, Math.min(.07, (now - (lastPaint || now - 16)) / 1000)); lastPaint = now; }
      frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame); previous = 0; lastPaint = 0;
      if (document.hidden) return;
      if (reduce.matches) draw(0, 0);
      else frame = requestAnimationFrame(tick);
    }
    resize(); draw(0, 0); start();
    const onResize = () => { resize(); if (reduce.matches) draw(0,0); };
    window.addEventListener("resize", onResize);
    reduce.addEventListener("change", start);
    window.addEventListener("scroll", onScroll, {passive:true});
    window.addEventListener("pointermove", onMove, {passive:true});
    document.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      reduce.removeEventListener("change", start);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", start);
    };
  }, [theme]);
  return <canvas ref={ref} className="space-background" aria-hidden="true" />;
}
