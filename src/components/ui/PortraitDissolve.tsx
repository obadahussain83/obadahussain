"use client";

import { useEffect, useRef, type RefObject } from "react";
import { motion, type MotionValue } from "framer-motion";

/**
 * Pixel-vapour layer for the hero portrait. On load the photo assembles from
 * rising pixels; scrolling away turns it back into pixels that drift upward,
 * tied to scroll position so it reverses on the way back.
 *
 * The real <img> stays the source of truth: it is shown whenever the effect
 * is at rest, and this canvas only exists for the frames in between. It sits
 * outside the photo box's CSS mask so pixels can leave the box.
 */

const INTRO_DELAY = 250;
const INTRO_MS = 3000;
/** Past this the CSS fallback has already revealed the photo: skip the intro. */
const INTRO_DEADLINE = 3000;
const CELL_CSS = { narrow: 6, wide: 7 };
const MOSAIC = 0.14; // Share of the timeline a cell spends as a flat pixel.
const SPREAD = 0.3; // Share of the timeline a cell spends flying away.
const SCROLL_START = 0.01;
const SCROLL_RANGE = 0.7;
const FADE_HEIGHT = 0.12; // Matches the mask on .hero-stage-photo-box.

type Cell = {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  a: number;
  threshold: number;
  drift: number;
  rise: number;
  phase: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// Stable per-cell noise, so a resize mid-scroll doesn't reshuffle the pixels.
const noise = (col: number, row: number, seed: number) => {
  const v = Math.sin(col * 12.9898 + row * 78.233 + seed * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

type Props = {
  imgRef: RefObject<HTMLImageElement>;
  photoRef: RefObject<HTMLDivElement>;
  scroll: MotionValue<number>;
  x: MotionValue<number>;
};

export default function PortraitDissolve({ imgRef, photoRef, scroll, x }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const photo = photoRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !img || !photo || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cells: Cell[] = [];
    let sharp: HTMLCanvasElement | null = null;
    let cellSize = 0;
    let photoBottom = 0;
    let photoHeight = 0;
    let boxW = 0;
    let boxH = 0;
    let gold = [210, 219, 232];

    let raf = 0;
    let clearTimer = 0;
    let current = 1;
    let introStart = 0;
    let introDone = false;
    let disposed = false;
    let failed = false;
    let watchdog = 0;
    let lastFrame = 0;

    // Fail open: the real portrait must never depend on the canvas finishing.
    const restore = () => {
      failed = true;
      cancelAnimationFrame(raf);
      raf = 0;
      window.clearInterval(watchdog);
      window.clearTimeout(clearTimer);
      photo.classList.remove("hero-photo-pending");
      photo.style.transition = "none";
      photo.style.opacity = "1";
      canvas.style.visibility = "hidden";
    };

    const readGold = () => {
      const channels = getComputedStyle(document.documentElement)
        .getPropertyValue("--accent-glow")
        .trim()
        .split(/\s+/)
        .map(Number);
      if (channels.length === 3 && channels.every(Number.isFinite)) gold = channels;
    };

    const build = () => {
      boxW = host.offsetWidth;
      boxH = host.offsetHeight;
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!boxW || !boxH || !nw || !nh) return false;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(canvas.clientWidth * dpr);
      const H = Math.round(canvas.clientHeight * dpr);
      if (!W || !H) return false;
      canvas.width = W;
      canvas.height = H;

      // Same fit as object-contain + object-bottom on the <img>.
      const scale = Math.min(boxW / nw, boxH / nh) * dpr;
      const dw = Math.round(nw * scale);
      const dh = Math.round(nh * scale);
      const dx = Math.round((W - dw) / 2);
      const dy = H - dh;
      photoBottom = H;
      photoHeight = dh;

      sharp = document.createElement("canvas");
      sharp.width = W;
      sharp.height = H;
      const sharpCtx = sharp.getContext("2d");
      if (!sharpCtx) return false;
      sharpCtx.imageSmoothingQuality = "high";
      sharpCtx.drawImage(img, dx, dy, dw, dh);

      // Integer device-pixel cells, so neighbouring pieces never show seams.
      cellSize = Math.max(3, Math.round((boxW < 420 ? CELL_CSS.narrow : CELL_CSS.wide) * dpr));
      const cols = Math.ceil(dw / cellSize);
      const rows = Math.ceil(dh / cellSize);
      const small = document.createElement("canvas");
      small.width = cols;
      small.height = rows;
      const smallCtx = small.getContext("2d", { willReadFrequently: true });
      if (!smallCtx) return false;
      smallCtx.imageSmoothingQuality = "high";
      smallCtx.drawImage(sharp, dx, dy, cols * cellSize, rows * cellSize, 0, 0, cols, rows);
      const { data } = smallCtx.getImageData(0, 0, cols, rows);

      cells = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const i = (row * cols + col) * 4;
          const a = data[i + 3];
          if (a < 8) continue;
          cells.push({
            x: dx + col * cellSize,
            y: dy + row * cellSize,
            r: data[i],
            g: data[i + 1],
            b: data[i + 2],
            a: a / 255,
            // Mostly noise, so the whole figure breaks up at once and stays
            // visible while the page scrolls the head out of view.
            threshold: 0.42 * (row / rows) + 0.58 * noise(col, row, 1),
            drift: (noise(col, row, 2) - 0.5) * 150 * dpr,
            rise: (110 + noise(col, row, 3) * 240) * dpr,
            phase: noise(col, row, 4) * Math.PI * 2,
          });
        }
      }
      return cells.length > 0;
    };

    const draw = (progress: number) => {
      if (!sharp) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const head = progress * (1 + MOSAIC + SPREAD) - MOSAIC;

      for (const cell of cells) {
        const local = head - cell.threshold;
        if (local < -MOSAIC) {
          ctx.drawImage(sharp, cell.x, cell.y, cellSize, cellSize, cell.x, cell.y, cellSize, cellSize);
        } else if (local < 0) {
          ctx.globalAlpha = cell.a;
          ctx.fillStyle = `rgb(${cell.r}, ${cell.g}, ${cell.b})`;
          ctx.fillRect(cell.x, cell.y, cellSize, cellSize);
          ctx.globalAlpha = 1;
        } else if (local < SPREAD) {
          const p = local / SPREAD;
          const glow = Math.min(1, p * 1.8);
          const size = cellSize * (1 - 0.55 * p);
          const wobble = Math.sin(cell.phase + p * 5) * cellSize * 1.2 * p;
          ctx.globalAlpha = cell.a * (1 - p) ** 1.3;
          ctx.fillStyle = `rgb(${Math.round(cell.r + (gold[0] - cell.r) * glow)}, ${Math.round(
            cell.g + (gold[1] - cell.g) * glow
          )}, ${Math.round(cell.b + (gold[2] - cell.b) * glow)})`;
          ctx.fillRect(
            cell.x + cell.drift * p + wobble,
            cell.y - cell.rise * p ** 1.6,
            size,
            size
          );
          ctx.globalAlpha = 1;
        }
      }

      // Same soft bottom edge the CSS mask gives the real photo.
      ctx.globalCompositeOperation = "destination-in";
      const fade = ctx.createLinearGradient(0, photoBottom, 0, photoBottom - photoHeight * FADE_HEIGHT);
      fade.addColorStop(0, "rgba(0, 0, 0, 0)");
      fade.addColorStop(1, "rgba(0, 0, 0, 1)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const scrollTarget = () => clamp01((scroll.get() - SCROLL_START) / SCROLL_RANGE);

    const showPhoto = () => {
      photo.style.transition = "opacity 0.22s linear";
      photo.style.opacity = "1";
      window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        if (current <= 0) ctx.clearRect(0, 0, canvas.width, canvas.height);
      }, 260);
    };

    const hidePhoto = () => {
      window.clearTimeout(clearTimer);
      photo.style.transition = "none";
      photo.style.opacity = "0";
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed || failed) return;
      lastFrame = performance.now();
      const target = scrollTarget();
      let settled: boolean;

      if (!introDone) {
        const t = clamp01((now - introStart - INTRO_DELAY) / INTRO_MS);
        current = Math.max(1 - easeInOut(t), target);
        introDone = t >= 1;
        settled = false;
      } else {
        current += (target - current) * 0.09;
        settled = Math.abs(target - current) < 0.0008;
        if (settled) current = target;
      }

      try {
        if (current > 0) {
          draw(current);
          hidePhoto();
        } else {
          draw(0);
          showPhoto();
        }
      } catch {
        restore();
        return;
      }
      if (!settled) raf = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!raf && !disposed && !failed && sharp) {
        lastFrame = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (disposed || failed) return;
      try {
        if (!build()) { restore(); return; }
      } catch { restore(); return; }
      readGold();
      const now = performance.now();
      if (now > INTRO_DEADLINE) {
        introDone = true;
        current = scrollTarget();
      } else {
        introStart = now;
      }
      try {
        draw(current);
        canvas.style.visibility = "visible";
        photo.classList.remove("hero-photo-pending");
        if (current > 0) hidePhoto();
        else photo.style.opacity = "1";
        kick();
        watchdog = window.setInterval(() => {
          if ((raf && performance.now() - lastFrame > 900) || (!introDone && performance.now() - introStart > INTRO_MS + INTRO_DELAY + 1200)) restore();
        }, 300);
      } catch { restore(); }
    };

    const fail = () => restore();
    const onVisibility = () => {
      if (document.hidden && !introDone) restore();
    };
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("contextlost", fail);

    if (img.complete && img.naturalWidth) start();
    else if (img.complete) fail();
    else {
      img.addEventListener("load", start, { once: true });
      img.addEventListener("error", fail, { once: true });
    }

    const stopScroll = scroll.on("change", () => {
      readGold();
      kick();
    });

    const resize = new ResizeObserver(() => {
      if (!sharp || failed || disposed) return;
      if (Math.abs(host.offsetWidth - boxW) < 2 && Math.abs(host.offsetHeight - boxH) < 2) return;
      try {
        if (!build()) { restore(); return; }
        draw(current);
        kick();
      } catch { restore(); }
    });
    resize.observe(host);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(clearTimer);
      window.clearInterval(watchdog);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("contextlost", fail);
      photo.style.opacity = "1";
      photo.style.transition = "";
      canvas.style.visibility = "hidden";
      img.removeEventListener("load", start);
      img.removeEventListener("error", fail);
      stopScroll();
      resize.disconnect();
    };
  }, [imgRef, photoRef, scroll]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="hero-stage-photo-box hero-stage-photo-fx pointer-events-none absolute bottom-0 z-10"
    >
      <motion.div style={{ x }} className="relative h-full w-full">
        <canvas ref={canvasRef} />
      </motion.div>
    </div>
  );
}
