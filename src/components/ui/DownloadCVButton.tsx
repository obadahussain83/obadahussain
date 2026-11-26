"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { FiDownload } from "react-icons/fi";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";

interface DownloadCVButtonProps {
  href: string;
  label: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Primary "Download CV" call-to-action: one solid button, nothing around it.
 * It lives in a zone that fills the empty space under the stats:
 *  - Mouse: it follows the cursor anywhere in the zone (clamped to it) and
 *    springs home when the cursor leaves.
 *  - Touch: phones have no cursor, so it glides across the zone with scroll.
 * The motion is decorative: under reduce-motion it stays put.
 */
export default function DownloadCVButton({ href, label }: DownloadCVButtonProps) {
  const reduceMotion = useReducedMotion();
  const zoneRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLAnchorElement>(null);

  // Offset from the badge's home position.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Spring-smoothed so the motion has momentum instead of tracking 1:1.
  const springX = useSpring(x, { stiffness: 170, damping: 22, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 170, damping: 22, mass: 0.5 });

  const { scrollYProgress } = useScroll({
    target: zoneRef,
    offset: ["start end", "end start"],
  });

  useEffect(() => {
    if (reduceMotion) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const glide = (progress: number) => {
      const zone = zoneRef.current;
      const el = ref.current;
      if (!zone || !el) return;
      // Offsets from home to each edge of the zone.
      const toLeft = -el.offsetLeft;
      const toRight = zone.clientWidth - el.offsetWidth - el.offsetLeft;
      const rtl = getComputedStyle(zone).direction === "rtl";
      const [from, to] = rtl ? [toRight, toLeft] : [toLeft, toRight];
      x.set(from + (to - from) * clamp((progress - 0.2) / 0.5, 0, 1));
    };
    glide(scrollYProgress.get());
    return scrollYProgress.on("change", glide);
  }, [reduceMotion, scrollYProgress, x]);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const zone = zoneRef.current;
    const el = ref.current;
    if (!zone || !el) return;
    const rect = zone.getBoundingClientRect();
    const halfW = el.offsetWidth / 2;
    const halfH = el.offsetHeight / 2;
    // offsetLeft/Top ignore the transform, so this measures from home.
    x.set(clamp(e.clientX - rect.left, halfW, rect.width - halfW) - (el.offsetLeft + halfW));
    y.set(clamp(e.clientY - rect.top, halfH, rect.height - halfH) - (el.offsetTop + halfH));
  };

  const reset = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    x.set(0);
    y.set(0);
  };

  return (
    <div
      ref={zoneRef}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      className="relative mt-5 flex items-start sm:mt-8 lg:-mb-32 lg:flex-1 lg:pb-32"
    >
      <motion.a
        ref={ref}
        href={href}
        download="Obada Hussein - Full Stack Developer CV.pdf"
        style={reduceMotion ? undefined : { x: springX, y: springY }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-accent-gradient px-8 py-4 text-base font-semibold text-night-900 shadow-glow transition-shadow duration-200 hover:shadow-glow-lg"
      >
        <FiDownload className="text-lg transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none" />
        {label}
      </motion.a>
    </div>
  );
}
