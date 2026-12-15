"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { techCount } from "@/data/stats";
import Reveal from "@/components/ui/Reveal";
import DownloadCVButton from "@/components/ui/DownloadCVButton";
import CosmicPortrait from "@/components/ui/CosmicPortrait";
import { useApp } from "@/context/AppProviders";

/**
 * One portrait, one introduction. The pixels the hero photo dissolved into
 * gather back here (see ui/PixelPortrait.tsx); everything else stays quiet so
 * that is what the visitor remembers.
 */
export default function About() {
  const { t } = useApp();

  return (
    <section id="about" className="relative overflow-hidden py-12 sm:py-28">
      <div className="container-px grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="h-[clamp(200px,38svh,340px)] sm:h-[62svh] lg:h-[84svh] lg:max-h-[780px]">
          <CosmicPortrait label={`${t.hero.firstName} ${t.hero.lastName}`} />
        </div>

        {/* Introduction beside the portrait */}
        <div className="lg:flex lg:flex-col lg:pt-[12svh]">
          <Reveal className="text-start">
            <span className="mb-2 block text-xs sm:mb-4 font-semibold uppercase tracking-[0.25em] text-accent-glow">
              {t.about.eyebrow}
            </span>
            <h2 className="text-4xl font-bold leading-[1.1] tracking-tight text-fg rtl:leading-[1.3] sm:text-6xl lg:text-7xl">
              {t.about.greeting} <span className="text-accent-glow">{t.hero.firstName} {t.hero.lastName}</span>
            </h2>
            <p className="mt-3 max-w-xl text-base leading-[1.75] sm:mt-6 sm:text-lg sm:leading-[1.8] text-muted">{t.about.text}</p>
            <p className="mt-3 text-sm font-medium sm:mt-5 text-fg/80">
              {t.about.cards[0].value} · {t.about.cards[1].value} · {t.about.cards[3].value}
            </p>

            <div className="mt-5 flex gap-8 sm:mt-9 sm:gap-14">
              <Stat value={projects.length} label={t.about.stats[0].label} />
              <Stat value={techCount} label={t.about.stats[1].label} />
            </div>
          </Reveal>

        </div>
      </div>
      <div className="mx-auto w-full px-5 sm:px-8 lg:px-12">
        <DownloadCVButton href={site.cvUrl} label={t.about.download} />
      </div>
    </section>
  );
}

/* ───────── Stat with count-up ───────── */

function Stat({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!inView || reduceMotion) {
      el.textContent = String(inView || reduceMotion ? value : 0);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => {
        el.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value, reduceMotion]);

  return (
    <div className="text-start">
      <span
        ref={ref}
        className="block font-bold tabular-nums leading-[1.2] tracking-tight text-fg text-4xl sm:text-5xl"
        dir="ltr"
      >
        {value}
      </span>
      <span className="mt-1.5 block text-xs leading-snug text-muted sm:text-sm">{label}</span>
    </div>
  );
}
