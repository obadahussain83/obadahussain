"use client";

import { useRef, useState, type MouseEvent } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { services } from "@/data/services";
import Reveal from "@/components/ui/Reveal";
import ProductBuild from "@/components/ui/ProductBuild";
import { focusProject } from "@/components/ui/ProjectRing";
import { useApp } from "@/context/AppProviders";

/**
 * A pinned scene: the section sticks under the navbar while one product is
 * built across the four services, each step tied to scroll. Under
 * reduce-motion the same scene jumps between finished steps.
 */
export default function Services() {
  const { t } = useApp();
  const reduceMotion = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const n = services.length;

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end end"],
  });

  const stepOf = (p: number) => Math.min(n - 1, Math.floor(p * n));
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(stepOf(p)));

  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5 });
  const stepped = useTransform(scrollYProgress, (p) => (stepOf(p) + 0.8) / n);
  const progress = reduceMotion ? stepped : smooth;

  // Lands 60% into a step: past its animation, on the part that holds.
  const goToStep = (i: number) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const top = scene.getBoundingClientRect().top + window.scrollY;
    const range = scene.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + range * ((i + 0.6) / n) });
  };

  const openProof = (e: MouseEvent<HTMLAnchorElement>, title: string) => {
    e.preventDefault();
    focusProject(title);
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  const service = services[active];
  const item = t.services.items[active];
  const Icon = service.icon;

  return (
    <section id="services" className="relative pt-12 sm:pt-32">
      <div className="container-px">
        {/* Heading (start-aligned) */}
        <Reveal className="mb-5 max-w-2xl text-start sm:mb-12">
          <span className="mb-2 flex items-center sm:mb-4 gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent-glow">
            {t.services.eyebrow}
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">
            {t.services.title}
          </h2>
          <p className="mt-3 text-base sm:mt-5 leading-[1.7] text-muted sm:text-lg">
            {t.services.description}
          </p>
        </Reveal>
      </div>

      <div ref={sceneRef} className="relative h-[185svh] md:h-[260vh]">
        <div
          className="container-px sticky top-16 flex h-[calc(100svh-4rem)] flex-col gap-3 pb-3 pt-2 sm:top-[4.5rem] sm:h-[calc(100svh-4.5rem)] md:gap-4 md:pb-4 md:grid md:grid-cols-[0.85fr_1.15fr] md:items-center md:gap-12 md:pb-8"
        >
          {/* Live build, on top on phones */}
          <div className="min-h-0 flex-1 md:order-2 md:h-[min(74svh,600px)] md:flex-none">
            <ProductBuild progress={progress} />
          </div>

          {/* Steps */}
          <div className="md:order-1">
            <ol className="grid grid-cols-4 gap-2 md:grid-cols-1 md:gap-0">
              {services.map((s, i) => (
                <Step
                  key={s.title}
                  index={i}
                  total={n}
                  title={t.services.items[i]?.title ?? s.title}
                  active={i === active}
                  progress={scrollYProgress}
                  onSelect={() => goToStep(i)}
                />
              ))}
            </ol>

            {/* Fixed height so switching steps never moves the pinned layout */}
            <div className="relative mt-4 h-[12.5rem] md:mt-6 md:h-[11.5rem]">
                <motion.div
                  key={active}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <h3 className="flex items-center gap-2 text-xl font-bold tracking-tight text-fg md:hidden">
                    <Icon className="shrink-0 text-accent-glow" size={18} />
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.7] text-muted sm:text-base md:mt-0">
                    {item.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {service.stack.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-card/10 bg-card/[0.03] px-3 py-1 text-xs font-medium text-fg/80"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                  <a
                    href="#projects"
                    onClick={(e) => openProof(e, service.project)}
                    className="group/proof mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-fg transition-colors hover:text-accent-glow"
                  >
                    {t.services.proof}
                    <FiArrowUpRight className="text-accent-glow transition-transform group-hover/proof:-translate-y-0.5 group-hover/proof:translate-x-0.5 rtl:-scale-x-100" />
                  </a>
                </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Step({
  index,
  total,
  title,
  active,
  progress,
  onSelect,
}: {
  index: number;
  total: number;
  title: string;
  active: boolean;
  progress: MotionValue<number>;
  onSelect: () => void;
}) {
  const fill = useTransform(progress, [index / total, (index + 1) / total], [0, 1]);

  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-label={title}
        aria-current={active ? "step" : undefined}
        className="group/step block w-full py-1.5 text-start md:py-3"
      >
        <span className="flex items-baseline gap-3">
          <span
            className={`font-mono text-xs font-bold transition-colors duration-300 ${
              active ? "text-accent-glow" : "text-muted-faint"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span
            className={`hidden text-xl font-bold tracking-tight transition-colors duration-300 group-hover/step:text-fg md:block lg:text-2xl ${
              active ? "text-fg" : "text-muted-faint"
            }`}
          >
            {title}
          </span>
        </span>
        <span className="mt-2 block h-0.5 overflow-hidden rounded-full bg-card/10">
          <motion.span
            style={{ scaleX: fill }}
            className="block h-full origin-left rounded-full bg-accent-gradient rtl:origin-right"
          />
        </span>
      </button>
    </li>
  );
}
