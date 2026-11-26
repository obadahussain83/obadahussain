"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  animate,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { FiArrowUpRight, FiChevronLeft, FiChevronRight, FiGithub, FiGlobe } from "react-icons/fi";
import { FaGooglePlay } from "react-icons/fa";
import type { Project } from "@/data/projects";
import { useApp } from "@/context/AppProviders";

/**
 * Projects as a slowly spinning 3D ring.
 * - Idles with a constant (linear) drift; pauses only with the cursor on a
 *   front-card link (so it can be clicked), off-screen, and for a moment
 *   after any interaction, then resumes.
 * - Drag/flick to spin with momentum, then springs to the nearest card.
 * - Clicking a side card (or the arrows / dots) brings it to the front.
 * Only transform + opacity animate, so it stays on the compositor.
 */

export interface RingItem {
  project: Project;
  /** Original index into projects/translations. */
  i: number;
}

const SECONDS_PER_CARD = 13;
const RESUME_AFTER = 7000; // allow time to read after any interaction
const DRAG_RATIO = 0.12; // deg per dragged px
const SNAP = { type: "spring", duration: 0.8, bounce: 0.15 } as const;

const FOCUS_HOLD = 3500; // ms a focused card stays put while the page scrolls to it
const FOCUS_EVENT = "project:focus";

/** Brings a project to the front of the ring, from anywhere on the page. */
export const focusProject = (title: string) =>
  window.dispatchEvent(new CustomEvent(FOCUS_EVENT, { detail: title }));

const mod = (n: number, m: number) => ((n % m) + m) % m;

export default function ProjectRing({ items }: { items: RingItem[] }) {
  const { t, lang } = useApp();
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { margin: "-15% 0px" });

  const n = items.length;
  const step = 360 / Math.max(n, 1);

  // Card width follows the stage: phones keep a compact card, wider
  // screens get a larger one (text sizes step up at md to match).
  const [cardW, setCardW] = useState(300);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setCardW(
        Math.round(w >= 720 ? Math.min(460, w * 0.4) : Math.min(320, Math.max(220, w * 0.68)))
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const large = cardW > 320;
  const cardH = Math.round(cardW * 0.625 + (large ? 250 : 210));
  // Scale perspective with the card so big rings don't over-distort.
  const perspective = Math.max(1400, Math.round(cardW * 4.4));
  // Distance from the centre so neighbouring cards just clear each other.
  const radius =
    n >= 3 ? Math.round(cardW / 2 / Math.tan(Math.PI / n) + cardW * 0.18) : Math.round(cardW * 0.6);

  const rot = useMotionValue(0);
  // Push the ring back by its radius so the front card sits on the screen
  // plane at its true width.
  const ringTransform = useTransform(
    rot,
    (r) => `translateZ(${-radius}px) rotateX(-4deg) rotateY(${r}deg)`
  );
  const cardEls = useRef<(HTMLElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hovered = useRef(false);
  useMotionValueEvent(rot, "change", (r) => {
    const idx = mod(Math.round(-r / step), n);
    setActive((prev) => (prev === idx ? prev : idx));
  });

  const pointer = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const lastInteract = useRef(0);
  const holdUntil = useRef(0);
  const anim = useRef<ReturnType<typeof animate> | null>(null);

  const touch = () => {
    lastInteract.current = performance.now();
  };

  // Checked per frame, not on pointer events: the ring moves under a still
  // cursor, so a link can arrive at (or leave) the cursor without any event.
  const pointerOnLink = () => {
    const p = pointer.current;
    if (!p) return false;
    const links = cardEls.current[active]?.querySelectorAll("a") ?? [];
    return [...links].some((a) => {
      const r = a.getBoundingClientRect();
      return p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
    });
  };

  useAnimationFrame((_, delta) => {
    if (!playing || reduceMotion || n < 2 || !inView) return;
    if (hovered.current || dragging.current || anim.current || pointerOnLink()) return;
    // performance.now(), not the callback's time: that one counts from mount, so
    // it runs behind lastInteract and stretches the pause.
    const now = performance.now();
    if (now < holdUntil.current || now - lastInteract.current < RESUME_AFTER) return;
    rot.set(rot.get() - (step / SECONDS_PER_CARD) * Math.min(delta, 50) / 1000);
  });

  const springTo = (target: number) => {
    anim.current?.stop();
    touch();
    anim.current = animate(rot, target, {
      ...(reduceMotion ? { duration: 0 } : SNAP),
      // The spring's tail is invisible but lasts seconds; release as soon as
      // the card has visibly landed, so the resume delay starts from there.
      onUpdate: (v) => {
        if (Math.abs(v - target) > 0.05) return;
        anim.current?.stop();
        anim.current = null;
        touch();
      },
      onComplete: () => {
        anim.current = null;
      },
    });
  };

  // Nearest equivalent angle that puts card `idx` at the front.
  const snapTo = (idx: number) => {
    const base = -idx * step;
    const k = Math.round((rot.get() - base) / 360);
    springTo(base + 360 * k);
  };

  useEffect(() => {
    const onFocus = (e: Event) => {
      const idx = items.findIndex(({ project }) => project.title === (e as CustomEvent<string>).detail);
      if (idx < 0) return;
      holdUntil.current = performance.now() + FOCUS_HOLD;
      snapTo(idx);
    };
    window.addEventListener(FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(FOCUS_EVENT, onFocus);
  });

  const rotateBy = (cards: number) =>
    springTo(Math.round(rot.get() / step) * step + cards * step);

  // Drag handling: distinguish a drag from a click on a card.
  const moved = useRef(0);

  return (
    <div>
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={t.projects.title}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") rotateBy(1);
          if (e.key === "ArrowRight") rotateBy(-1);
        }}
        className="relative mx-auto w-full select-none rounded-3xl outline-none [perspective-origin:50%_35%] focus-visible:ring-1 focus-visible:ring-accent/40"
        style={{ height: cardH + 70, perspective }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") pointer.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") hovered.current = true; }}
        onPointerLeave={() => {
          pointer.current = null;
          hovered.current = false;
        }}
        onFocusCapture={() => { setPlaying(false); }}
      >
        {/* Soft floor glow under the ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[10%] bottom-0 h-24 rounded-[100%] bg-accent/20 blur-3xl"
        />

        <motion.div
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
          onPointerDown={() => {
            moved.current = 0;
          }}
          onClickCapture={(e) => {
            // A drag that ends over a link must not open it.
            if (moved.current > 6) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onClick={(e) => {
            // Side cards sit behind the screen plane, so their clicks land
            // here. Find the facing card whose projected box holds the point.
            if (e.target !== e.currentTarget) return;
            let best = -1;
            let bestFacing = 0;
            cardEls.current.forEach((el, idx) => {
              if (!el) return;
              const facing = Math.cos(((idx * step + rot.get()) * Math.PI) / 180);
              const r = el.getBoundingClientRect();
              const inside =
                e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
              if (inside && facing > bestFacing) {
                best = idx;
                bestFacing = facing;
              }
            });
            if (best < 0) return;
            if (best !== active) {
              snapTo(best);
              return;
            }
            // The ring's tilt dips the front card's lower edge behind the
            // plane too, so its links can miss the hit test: open the one
            // under the pointer.
            const link = [...(cardEls.current[best]?.querySelectorAll("a") ?? [])].find((a) => {
              const r = a.getBoundingClientRect();
              return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
            });
            link?.click();
          }}
          onPanStart={() => {
            anim.current?.stop();
            anim.current = null;
            dragging.current = true;
          }}
          onPan={(_, info) => {
            moved.current += Math.abs(info.delta.x);
            rot.set(rot.get() + info.delta.x * DRAG_RATIO);
          }}
          onPanEnd={(_, info) => {
            dragging.current = false;
            // Carry the flick's momentum, then land on a card.
            const projected = rot.get() + Math.max(-step, Math.min(step, info.velocity.x * DRAG_RATIO * 0.12));
            springTo(Math.round(projected / step) * step);
          }}
        >
          <motion.div
            className="absolute left-1/2 top-6 [transform-style:preserve-3d]"
            style={{ transform: ringTransform, width: 0, height: cardH }}
          >
            {items.map(({ project, i }, idx) => (
              <RingCard
                key={project.title}
                project={project}
                trIndex={i}
                idx={idx}
                step={step}
                radius={radius}
                width={cardW}
                height={cardH}
                rot={rot}
                isActive={idx === active}
                large={large}
                cardRef={(el) => {
                  cardEls.current[idx] = el;
                }}
                onSelect={() => {
                  if (idx === active) return false;
                  snapTo(idx);
                  return true;
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Controls */}
      {n > 1 && (
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="flex w-full max-w-xl items-center justify-center gap-2 sm:gap-4" dir="ltr">
            <button
              type="button"
              onClick={() => rotateBy(1)}
              aria-label={t.projects.ring.prev}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-card/15 text-fg/80 transition-[transform,border-color,color] duration-150 ease-out hover:border-accent/50 hover:text-accent-glow active:scale-[0.96]"
            >
              <FiChevronLeft size={18} />
            </button>
            <div className="flex min-w-0 flex-wrap items-center justify-center gap-1 sm:gap-2">
              {items.map(({ project, i }, idx) => (
                <button
                  key={project.title}
                  type="button"
                  onClick={() => snapTo(idx)}
                  aria-label={`${t.projects.ring.goTo}: ${t.projects.items[i]?.title ?? project.title}`}
                  aria-current={idx === active}
                  className="group flex h-6 min-w-[1rem] items-center justify-center sm:min-w-[1.5rem]"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out ${
                      idx === active ? "w-6 bg-accent-glow" : "w-1.5 bg-fg/25 group-hover:bg-fg/50"
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => rotateBy(-1)}
              aria-label={t.projects.ring.next}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-card/15 text-fg/80 transition-[transform,border-color,color] duration-150 ease-out hover:border-accent/50 hover:text-accent-glow active:scale-[0.96]"
            >
              <FiChevronRight size={18} />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs tabular-nums text-muted" dir="ltr">{active + 1} / {n}</span>
            {!reduceMotion && <button type="button" onClick={() => { touch(); setPlaying(!playing); }} className="min-h-9 rounded-full border border-card/15 px-4 text-xs text-fg hover:border-accent/40">{playing ? (lang === "ar" ? "إيقاف الدوران" : "Pause rotation") : (lang === "ar" ? "تشغيل الدوران" : "Play rotation")}</button>}
          </div>
          <p className="text-xs text-muted-faint">{t.projects.ring.hint}</p>
        </div>
      )}
    </div>
  );
}

interface RingCardProps {
  project: Project;
  trIndex: number;
  idx: number;
  step: number;
  radius: number;
  width: number;
  height: number;
  rot: MotionValue<number>;
  isActive: boolean;
  large: boolean;
  cardRef: (el: HTMLElement | null) => void;
  /** Returns true when the click was consumed (brought to front). */
  onSelect: () => boolean;
}

function RingCard({
  project,
  trIndex,
  idx,
  step,
  radius,
  width,
  height,
  rot,
  isActive,
  large,
  cardRef,
  onSelect,
}: RingCardProps) {
  const { t } = useApp();
  const tr = t.projects.items[trIndex];
  const angle = idx * step;

  // Fade cards as they turn away from the viewer.
  const opacity = useTransform(rot, (r) => {
    const facing = Math.cos(((angle + r) * Math.PI) / 180);
    return 0.3 + 0.7 * Math.pow(Math.max(facing, 0), 1.4);
  });

  return (
    <motion.article
      ref={cardRef}
      onClickCapture={(e) => {
        if (onSelect()) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      aria-hidden={!isActive}
      className={`surface group absolute top-0 flex flex-col overflow-hidden rounded-2xl border bg-card/[0.02] [backface-visibility:hidden] transition-[border-color,box-shadow] duration-300 ${
        isActive ? "border-accent/40 shadow-glow-sm" : "border-card/10 cursor-pointer"
      }`}
      style={{
        width,
        height,
        left: -width / 2,
        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
        opacity,
      }}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden">
        {project.image ? (
          <>
            <Image
              src={project.image}
              alt={tr?.title ?? project.title}
              fill
              draggable={false}
              sizes={large ? "460px" : "320px"}
              className={project.image === "/projects/gssp.jpg" ? "object-contain bg-night-800" : "object-cover object-top"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-night-900/70 via-night-900/10 to-transparent" />
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-night-800 px-6 pt-6 text-center">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--accent)/0.14),transparent_72%)]" />
            <FiGlobe aria-hidden="true" className="relative text-accent-glow" size={30} />
            <span className="relative line-clamp-2 text-lg font-semibold text-fg">{tr?.title ?? project.title}</span>
            <span dir="ltr" className="relative max-w-full truncate text-xs text-muted">{new URL(project.liveUrl).hostname}</span>
          </div>
        )}
        {project.tag && (
          <span
            className={`absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md ${
              project.tag === "company"
                ? "border-accent/40 bg-accent/10 text-accent-glow"
                : "border-card/20 bg-night-900/60 text-fg/85"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                project.tag === "company" ? "bg-accent-glow" : "bg-fg/60"
              }`}
            />
            {t.projects.tags[project.tag]}
          </span>
        )}
      </div>

      <div className={`flex min-h-0 flex-1 flex-col ${large ? "p-7" : "p-5"}`}>
        <h3 className={`line-clamp-1 font-bold text-fg ${large ? "text-2xl" : "text-lg"}`}>{tr?.title ?? project.title}</h3>
        <p className={`line-clamp-2 leading-relaxed text-muted ${large ? "mt-2.5 text-base" : "mt-1.5 text-sm"}`}>
          {tr?.description ?? project.description}
        </p>

        <div className={`flex flex-wrap gap-1.5 overflow-hidden ${project.technologies.length === 0 ? "hidden" : large ? "mt-4 max-h-7" : "mt-3 max-h-6"}`}>
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className={`rounded-md border border-card/10 px-2 py-0.5 font-medium text-fg/75 ${large ? "text-xs" : "text-[11px]"}`}
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-3 pt-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              draggable={false}
              className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent-glow"
            >
              {t.projects.view}
              <FiArrowUpRight className="text-accent-glow transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 rtl:-scale-x-100" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              draggable={false}
              aria-label={`${project.title} on GitHub`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-card/10 text-fg/70 transition-colors hover:border-accent/50 hover:text-fg"
            >
              <FiGithub size={16} />
            </a>
          )}
          {project.playStoreUrl && (
            <a
              href={project.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              draggable={false}
              aria-label={`${project.title} on Google Play`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-card/10 px-3 text-xs font-semibold text-fg/80 transition-colors hover:border-accent/50 hover:text-fg"
            >
              <FaGooglePlay size={14} />
              Google Play
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}
