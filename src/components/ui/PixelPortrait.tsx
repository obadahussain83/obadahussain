"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useScroll } from "framer-motion";

/**
 * The hero photo redrawn as gold pixels. It picks up the idea of the hero:
 * there the portrait dissolves into pixels on scroll, here those pixels gather
 * back into it. Scattered pixels assemble as the section scrolls in, and they
 * part around the cursor (or a finger) and settle back.
 *
 * Canvas 2D, and it only draws while something is moving. Pixels are grouped
 * by tone so each frame changes fillStyle a handful of times, not per pixel.
 */

const SRC = "/profile-cutout.png";
const CELL = 4;
const CROP = 0.72; // Top share of the photo to draw: closer in, so the face reads.
const TONES = 6;
const PUSH_RADIUS = 96;
const PUSH_FORCE = 46;
const ASSEMBLE = 0.5; // Share of the scroll each pixel spends travelling.

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const noise = (a: number, b: number, seed: number) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + seed * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

const channels = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** Dim amber for the shadows, rising through gold to the text colour. */
const buildPalette = () => {
  const deep = channels("--accent-deep");
  const glow = channels("--accent-glow");
  const fg = channels("--fg");
  return Array.from({ length: TONES }, (_, i) => {
    const t = i / (TONES - 1);
    const rgb = t < 0.65 ? mix(deep, glow, t / 0.65) : mix(glow, fg, (t - 0.65) / 0.35);
    return `rgb(${rgb.join(" ")})`;
  });
};

type Dots = {
  count: number;
  homeX: Float32Array;
  homeY: Float32Array;
  fromX: Float32Array;
  fromY: Float32Array;
  delay: Float32Array;
  size: Float32Array;
  offX: Float32Array;
  offY: Float32Array;
  /** Index ranges into the arrays, one per tone. */
  bands: [number, number][];
};

export default function PixelPortrait({ label }: { label: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: boxRef, offset: ["start 95%", "start 15%"] });

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;

    let dots: Dots | null = null;
    let palette: string[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let current = reduceMotion ? 1 : 0;
    let pointer: { x: number; y: number } | null = null;
    let disposed = false;

    const img = new Image();

    const build = () => {
      width = box.clientWidth;
      height = box.clientHeight;
      if (!width || !height || !img.naturalWidth) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const cropH = img.naturalHeight * CROP;
      const scale = Math.min(width / img.naturalWidth, height / cropH);
      const drawW = img.naturalWidth * scale;
      const drawH = cropH * scale;
      const left = (width - drawW) / 2;
      const top = height - drawH;
      const cell = CELL;
      const cols = Math.floor(drawW / cell);
      const rows = Math.floor(drawH / cell);

      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const lightTheme = document.documentElement.getAttribute("data-theme") === "light";
      const smallCtx = small.getContext("2d", { willReadFrequently: true });
      if (!smallCtx) return;
      smallCtx.imageSmoothingQuality = "high";
      smallCtx.drawImage(img, 0, 0, img.naturalWidth, cropH, 0, 0, cols, rows);
      const { data } = smallCtx.getImageData(0, 0, cols, rows);

      const groups: { x: number; y: number; light: number; col: number; row: number }[][] =
        Array.from({ length: TONES }, () => []);
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          if (data[i + 3] < 110) continue;
          const luma = (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255;
          // Stretch the contrast so the face reads at this low resolution.
          const stretched = clamp01((luma - 0.06) / 0.72) ** 0.85;
          // Ink on paper in light mode: shadows get the big dark pixels.
          const light = lightTheme ? 1 - stretched : stretched;
          const tone = Math.min(TONES - 1, Math.floor(light * TONES));
          groups[tone].push({ x: left + col * cell, y: top + row * cell, light, col, row });
        }
      }

      const count = groups.reduce((sum, g) => sum + g.length, 0);
      const next: Dots = {
        count,
        homeX: new Float32Array(count),
        homeY: new Float32Array(count),
        fromX: new Float32Array(count),
        fromY: new Float32Array(count),
        delay: new Float32Array(count),
        size: new Float32Array(count),
        offX: new Float32Array(count),
        offY: new Float32Array(count),
        bands: [],
      };
      let n = 0;
      groups.forEach((group) => {
        const start = n;
        for (const dot of group) {
          const angle = noise(dot.col, dot.row, 1) * Math.PI * 2;
          const reach = (0.35 + noise(dot.col, dot.row, 2) * 0.75) * Math.max(width, height);
          next.homeX[n] = dot.x;
          next.homeY[n] = dot.y;
          next.fromX[n] = dot.x + Math.cos(angle) * reach;
          next.fromY[n] = dot.y + Math.sin(angle) * reach;
          next.delay[n] = noise(dot.col, dot.row, 3) * (1 - ASSEMBLE);
          next.size[n] = cell * (0.34 + 0.56 * dot.light);
          n++;
        }
        next.bands.push([start, n]);
      });
      dots = next;
    };

    const draw = () => {
      if (!dots) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const { homeX, homeY, fromX, fromY, delay, size, offX, offY, bands } = dots;
      bands.forEach(([start, end], tone) => {
        ctx.fillStyle = palette[tone];
        for (let i = start; i < end; i++) {
          const t = easeOut(clamp01((current - delay[i]) / ASSEMBLE));
          if (t <= 0) continue;
          const x = fromX[i] + (homeX[i] - fromX[i]) * t + offX[i];
          const y = fromY[i] + (homeY[i] - fromY[i]) * t + offY[i];
          ctx.fillRect(x, y, size[i], size[i]);
        }
      });
    };

    /** Eases each pixel toward its push from the pointer. True while moving. */
    const stepPush = () => {
      if (!dots) return false;
      const { homeX, homeY, offX, offY, count } = dots;
      const p = pointer;
      let moving = false;
      for (let i = 0; i < count; i++) {
        let tx = 0;
        let ty = 0;
        if (p) {
          const dx = homeX[i] - p.x;
          const dy = homeY[i] - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < PUSH_RADIUS * PUSH_RADIUS && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const force = (1 - d / PUSH_RADIUS) ** 2 * PUSH_FORCE;
            tx = (dx / d) * force;
            ty = (dy / d) * force;
          }
        }
        offX[i] += (tx - offX[i]) * 0.14;
        offY[i] += (ty - offY[i]) * 0.14;
        if (Math.abs(tx - offX[i]) > 0.08 || Math.abs(ty - offY[i]) > 0.08) moving = true;
      }
      return moving;
    };

    const target = () => (reduceMotion ? 1 : scrollYProgress.get());

    const tick = () => {
      raf = 0;
      if (disposed) return;
      const goal = target();
      current += (goal - current) * 0.12;
      const assembling = Math.abs(goal - current) > 0.0008;
      if (!assembling) current = goal;
      const pushing = !reduceMotion && stepPush();
      draw();
      if (assembling || pushing) raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf && !disposed && dots) raf = requestAnimationFrame(tick);
    };

    const onLoad = () => {
      if (disposed) return;
      palette = buildPalette();
      build();
      draw();
      kick();
    };
    img.onload = onLoad;
    img.src = SRC;

    const stopScroll = scrollYProgress.on("change", kick);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };
    if (!reduceMotion) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerdown", onMove);
      canvas.addEventListener("pointerleave", onLeave);
      canvas.addEventListener("pointerup", onLeave);
      canvas.addEventListener("pointercancel", onLeave);
    }

    const resize = new ResizeObserver(() => {
      if (Math.abs(box.clientWidth - width) < 2 && Math.abs(box.clientHeight - height) < 2) return;
      build();
      draw();
    });
    resize.observe(box);

    const theme = new MutationObserver(() => {
      palette = buildPalette();
      build();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      img.onload = null;
      stopScroll();
      resize.disconnect();
      theme.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
    };
  }, [reduceMotion, scrollYProgress]);

  return (
    <div ref={boxRef} className="pixel-portrait relative h-full w-full">
      <canvas ref={canvasRef} role="img" aria-label={label} className="block h-full w-full touch-pan-y" />
    </div>
  );
}
