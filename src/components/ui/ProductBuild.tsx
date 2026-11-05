"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/**
 * One product being built, driven by a 0-1 scroll progress:
 *   1. Three layers (UI, API, DB) drop into a stack.
 *   2. The UI layer opens into a website.
 *   3. The site steps back and requests flow through the API to the data.
 *   4. The layers merge into a live dashboard.
 *
 * Everything is purely decorative, so its labels are not translated and the
 * whole stage is hidden from assistive tech.
 */

// Each step animates in its first part, then holds so its copy can be read.
const STOPS = [0, 0.16, 0.25, 0.42, 0.5, 0.66, 0.75, 0.9, 1];
const ISO_X = 56;
const ISO_Z = -42;
const ISO = {
  rotateX: [ISO_X, ISO_X, ISO_X, 0, 0, 0, 0, 0, 0],
  rotateZ: [ISO_Z, ISO_Z, ISO_Z, 0, 0, 0, 0, 0, 0],
};
// API and DB stay tilted through step 2 (they're hidden) and flatten for step 3.
const ISO_LATE = {
  rotateX: [ISO_X, ISO_X, ISO_X, ISO_X, ISO_X, 0, 0, 0, 0],
  rotateZ: [ISO_Z, ISO_Z, ISO_Z, ISO_Z, ISO_Z, 0, 0, 0, 0],
};

type Track = {
  x: number[];
  y: number[];
  rotateX: number[];
  rotateZ: number[];
  scale: number[];
  opacity: number[];
};

const UI_TRACK: Track = {
  ...ISO,
  x: [0, 0, 0, 0, 0, 0, 0, 0, 0],
  y: [-120, -42, -42, 0, 0, -44, -44, 0, 0],
  scale: [0.66, 0.66, 0.66, 1.2, 1.2, 0.72, 0.72, 1.25, 1.25],
  opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1],
};
const API_TRACK: Track = {
  ...ISO_LATE,
  x: [0, 0, 0, 0, 0, -52, -52, 0, 0],
  y: [0, 0, 0, 40, 40, 58, 58, 0, 0],
  scale: [0.66, 0.66, 0.66, 0.5, 0.5, 0.5, 0.5, 0.3, 0.3],
  opacity: [0, 1, 1, 0, 0, 1, 1, 0, 0],
};
const DB_TRACK: Track = {
  ...ISO_LATE,
  x: [0, 0, 0, 0, 0, 52, 52, 0, 0],
  y: [120, 42, 42, 60, 60, 58, 58, 0, 0],
  scale: [0.66, 0.66, 0.66, 0.5, 0.5, 0.5, 0.5, 0.3, 0.3],
  opacity: [0, 1, 1, 0, 0, 1, 1, 0, 0],
};

const percent = (values: number[]) => values.map((v) => `${v}%`);

function Plate({
  progress,
  track,
  z,
  children,
}: {
  progress: MotionValue<number>;
  track: Track;
  z: number;
  children: ReactNode;
}) {
  const x = useTransform(progress, STOPS, percent(track.x));
  const y = useTransform(progress, STOPS, percent(track.y));
  const rotateX = useTransform(progress, STOPS, track.rotateX);
  const rotateZ = useTransform(progress, STOPS, track.rotateZ);
  const scale = useTransform(progress, STOPS, track.scale);
  const opacity = useTransform(progress, STOPS, track.opacity);

  return (
    <motion.div
      style={{ x, y, rotateX, rotateZ, scale, opacity, zIndex: z, transformPerspective: 1200 }}
      className="relative col-start-1 row-start-1 aspect-[4/3] w-[62%] overflow-hidden rounded-2xl border border-accent/40 bg-night-800 shadow-[0_24px_60px_-28px_rgb(var(--accent)/0.55)]"
    >
      {children}
    </motion.div>
  );
}

/** Fades content in and out of a plate over the given progress points. */
function Layer({
  progress,
  points,
  values,
  className = "",
  children,
}: {
  progress: MotionValue<number>;
  points: number[];
  values: number[];
  className?: string;
  children: ReactNode;
}) {
  const opacity = useTransform(progress, points, values);
  return (
    <motion.div style={{ opacity }} className={`absolute inset-0 ${className}`}>
      {children}
    </motion.div>
  );
}

function PlateLabel({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
      <span className="font-mono text-4xl font-bold tracking-wider text-accent-glow sm:text-6xl">{name}</span>
      <span className="font-mono text-sm text-muted sm:text-lg">{detail}</span>
    </div>
  );
}

/** Drops a block into the page as the website forms in step 2. */
function PageBlock({
  progress,
  at,
  className,
}: {
  progress: MotionValue<number>;
  at: number;
  className: string;
}) {
  const opacity = useTransform(progress, [at, at + 0.05], [0, 1]);
  const y = useTransform(progress, [at, at + 0.05], [10, 0]);
  return <motion.div style={{ opacity, y }} className={className} />;
}

function Website({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="flex h-full flex-col" dir="ltr">
      <div className="flex items-center gap-1.5 border-b border-card/10 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-accent-deep" />
        <span className="h-2 w-2 rounded-full bg-accent" />
        <span className="h-2 w-2 rounded-full bg-accent-glow" />
        <span className="ms-2 h-3 flex-1 rounded-full bg-card/[0.07]" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <PageBlock progress={progress} at={0.3} className="h-3 w-3/5 rounded bg-fg/70" />
        <PageBlock progress={progress} at={0.33} className="h-2 w-4/5 rounded bg-fg/20" />
        <PageBlock progress={progress} at={0.35} className="mt-1 h-5 w-20 rounded-full bg-accent-gradient" />
        <div className="mt-auto grid flex-1 grid-cols-3 gap-2 pt-2">
          <PageBlock progress={progress} at={0.37} className="rounded-lg border border-card/10 bg-card/[0.05]" />
          <PageBlock progress={progress} at={0.39} className="rounded-lg border border-card/10 bg-card/[0.05]" />
          <PageBlock progress={progress} at={0.41} className="rounded-lg border border-card/10 bg-card/[0.05]" />
        </div>
      </div>
    </div>
  );
}

function Stat({
  progress,
  label,
  to,
  suffix = "",
}: {
  progress: MotionValue<number>;
  label: string;
  to: number;
  suffix?: string;
}) {
  const value = useTransform(progress, [0.78, 0.92], [0, to]);
  const text = useTransform(value, (v) => `${Math.round(v).toLocaleString("en-US")}${suffix}`);
  return (
    <div className="rounded-lg border border-card/10 bg-card/[0.04] p-2">
      <div className="text-[9px] text-muted sm:text-[10px]">{label}</div>
      <motion.div className="mt-0.5 font-mono text-xs font-bold text-fg sm:text-sm">{text}</motion.div>
    </div>
  );
}

const BARS = [0.42, 0.6, 0.5, 0.78, 0.64, 0.9, 0.72, 1];

function Bar({ progress, height, index }: { progress: MotionValue<number>; height: number; index: number }) {
  const start = 0.78 + index * 0.012;
  const scaleY = useTransform(progress, [start, start + 0.08], [0, height]);
  return (
    <motion.div
      style={{ scaleY }}
      className="h-full flex-1 origin-bottom rounded-t bg-gradient-to-t from-accent-deep to-accent-glow"
    />
  );
}

function Dashboard({ progress }: { progress: MotionValue<number> }) {
  const pathLength = useTransform(progress, [0.8, 0.95], [0, 1]);
  return (
    <div className="flex h-full flex-col gap-2 bg-night-800 p-3" dir="ltr">
      <div className="grid grid-cols-3 gap-2">
        <Stat progress={progress} label="Users" to={12480} />
        <Stat progress={progress} label="Orders" to={3267} />
        <Stat progress={progress} label="Uptime" to={99} suffix="%" />
      </div>
      <div className="relative flex min-h-0 flex-1 items-end gap-1.5 rounded-lg border border-card/10 bg-card/[0.03] p-2">
        {BARS.map((height, i) => (
          <Bar key={i} progress={progress} height={height} index={i} />
        ))}
        <svg className="absolute inset-2 h-[calc(100%-1rem)] w-[calc(100%-1rem)]" viewBox="0 0 100 40" preserveAspectRatio="none" fill="none">
          <motion.path
            d="M0 32 C14 30 20 22 34 24 S54 14 66 16 S88 6 100 4"
            stroke="rgb(var(--fg))"
            strokeWidth="1.4"
            style={{ pathLength }}
          />
        </svg>
      </div>
    </div>
  );
}

function Requests() {
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 px-3 font-mono text-sm sm:text-xl" dir="ltr">
      <span className="text-accent-glow">GET /projects</span>
      <span className="text-muted">POST /orders</span>
      <span className="text-emerald-400">200 OK</span>
    </div>
  );
}

function Rows() {
  return (
    <div className="flex h-full flex-col justify-center gap-2 px-4">
      {[0.9, 0.7, 0.8, 0.55].map((w, i) => (
        <span key={i} className="h-2 rounded-full bg-accent/40" style={{ width: `${w * 100}%` }} />
      ))}
    </div>
  );
}

export default function ProductBuild({ progress }: { progress: MotionValue<number> }) {
  const linkOpacity = useTransform(progress, [0, 0.58, 0.66, 0.75, 0.8], [0, 0, 1, 1, 0]);

  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden rounded-3xl border border-card/10 bg-night-900/60"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />

      {/* Requests travelling between the layers in step 3 */}
      <motion.svg
        style={{ opacity: linkOpacity }}
        className="pb-links absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M42 44 L26 62" />
        <path d="M58 44 L74 62" />
        <path d="M41 74 L59 74" />
      </motion.svg>

      <div className="absolute inset-0 grid place-items-center">
        <Plate progress={progress} track={DB_TRACK} z={1}>
          <Layer progress={progress} points={[0, 0.5, 0.6]} values={[1, 1, 0]}>
            <PlateLabel name="DB" detail="MySQL · Cache" />
          </Layer>
          <Layer progress={progress} points={[0.5, 0.6]} values={[0, 1]}>
            <Rows />
          </Layer>
        </Plate>

        <Plate progress={progress} track={API_TRACK} z={2}>
          <Layer progress={progress} points={[0, 0.5, 0.6]} values={[1, 1, 0]}>
            <PlateLabel name="API" detail="REST · Auth" />
          </Layer>
          <Layer progress={progress} points={[0.5, 0.6]} values={[0, 1]}>
            <Requests />
          </Layer>
        </Plate>

        <Plate progress={progress} track={UI_TRACK} z={3}>
          <Layer progress={progress} points={[0, 0.25, 0.32]} values={[1, 1, 0]}>
            <PlateLabel name="UI" detail="React · Next.js" />
          </Layer>
          <Layer progress={progress} points={[0.25, 0.32]} values={[0, 1]}>
            <Website progress={progress} />
          </Layer>
          <Layer progress={progress} points={[0.74, 0.8]} values={[0, 1]}>
            <Dashboard progress={progress} />
          </Layer>
        </Plate>
      </div>
    </div>
  );
}
