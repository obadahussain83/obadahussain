"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiArrowUpRight, FiGrid, FiRotateCw, FiGithub } from "react-icons/fi";
import { FaGooglePlay } from "react-icons/fa";
import { motion } from "framer-motion";
import { projects } from "@/data/projects";
import Reveal from "@/components/ui/Reveal";
import ProjectRing, { type RingItem } from "@/components/ui/ProjectRing";
import { useApp } from "@/context/AppProviders";

type Filter = "all" | "company" | "personal";
const FILTERS: Filter[] = ["all", "company", "personal"];

export default function Projects() {
  const { t, lang } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<"grid" | "ring">("ring");
  const [focused, setFocused] = useState<string | null>(null);

  // Service proof links always reveal their project, even after filtering.
  useEffect(() => {
    const onFocus = (event: Event) => {
      setFilter("all");
      setView("grid");
      setFocused((event as CustomEvent<string>).detail);
    };
    window.addEventListener("project:focus", onFocus);
    return () => window.removeEventListener("project:focus", onFocus);
  }, []);

  useEffect(() => {
    if (!focused || view !== "grid") return;
    const i = projects.findIndex((p) => p.title === focused);
    const el = document.getElementById(`project-card-${i}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
    setFocused(null);
  }, [focused, view, filter]);

  // Keep the original index so translations stay aligned after filtering.
  const visible = projects
    .map((project, i) => ({ project, i }))
    .filter(({ project }) => filter === "all" || project.tag === filter);

  return (
    <section id="projects" className="relative overflow-hidden py-12 sm:py-32">
      <div className="container-px">
        {/* Heading (start-aligned) */}
        <Reveal className="mb-5 max-w-2xl text-start sm:mb-10">
          <span className="mb-2 flex items-center sm:mb-4 gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent-glow">
            {t.projects.eyebrow}
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">
            {t.projects.title}
          </h2>
          <p className="mt-3 text-base sm:mt-5 leading-[1.7] text-muted sm:text-lg">
            {t.projects.description}
          </p>
        </Reveal>

        {/* Filter tabs — scrollable on very small screens, no clipping */}
        <Reveal className="mb-4 -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:px-0">
          {FILTERS.map((f) => {
            const isActive = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={isActive}
                className={`relative shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors duration-300 ${
                  isActive
                    ? "border-accent/50 text-fg"
                    : "border-card/10 text-muted hover:border-card/20 hover:text-fg"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-accent/10"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {t.projects.filters[f]}
              </button>
            );
          })}
        </Reveal>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <p className="text-sm text-muted" aria-live="polite">
            {lang === "ar" ? `${visible.length} مشروع` : `${visible.length} projects`}
          </p>
          <div className="inline-flex rounded-full border border-card/15 bg-card/[0.03] p-1">
            {(["grid", "ring"] as const).map((mode) => {
              const Icon = mode === "grid" ? FiGrid : FiRotateCw;
              const label = mode === "grid" ? (lang === "ar" ? "عرض الكل" : "View all") : (lang === "ar" ? "عرض ثلاثي الأبعاد" : "3D view");
              return (
                <button key={mode} type="button" aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors sm:text-sm ${view === mode ? "bg-accent/15 text-accent-glow" : "text-muted hover:text-fg"}`}>
                  <Icon size={15} aria-hidden="true" />{label}
                </button>
              );
            })}
          </div>
        </div>
        {view === "grid" ? <ProjectGrid items={visible} /> : <ProjectRing key={filter} items={visible} />}
      </div>
    </section>
  );
}

function ProjectGrid({ items }: { items: RingItem[] }) {
  const { t, lang } = useApp();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
      {items.map(({ project, i }) => {
        const tr = t.projects.items[i];
        const title = tr?.title ?? project.title;
        return (
          <article key={project.title} id={`project-card-${i}`} tabIndex={-1}
            className="surface group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-card/10 bg-card/[0.02] transition-[border-color,box-shadow,transform] duration-300 motion-safe:hover:-translate-y-1 hover:border-accent/40 hover:shadow-glow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
            <div className="relative aspect-[16/10] overflow-hidden bg-night-800">
              {project.image ? (
                <Image src={project.image} alt={title} fill sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className={project.image === "/projects/gssp.jpg" ? "object-contain" : "object-cover object-top"} />
              ) : (
                <div className="grid h-full place-items-center px-5 text-center font-semibold text-fg">{title}</div>
              )}
              {project.tag && (
                <span className="absolute start-3 top-3 rounded-full border border-accent/30 bg-night-900/90 px-3 py-1 text-[11px] font-medium text-accent-glow">{t.projects.tags[project.tag]}</span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <h3 className="text-lg font-bold text-fg">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{tr?.description ?? project.description}</p>
              {project.technologies.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => <span key={tech} className="rounded-md border border-card/10 px-2 py-0.5 text-[11px] text-fg/75">{tech}</span>)}
                </div>
              )}
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-4">
                <a href={(lang === "en" ? "/en" : "") + "/projects/" + project.slug} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-fg hover:text-accent-glow">{lang === "ar" ? "تفاصيل المشروع" : "Project details"}<FiArrowUpRight className="text-accent-glow rtl:-scale-x-100" /></a>
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="ms-auto inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-glow hover:text-fg">{lang === "ar" ? "زيارة الموقع" : "Live site"}<FiArrowUpRight className="rtl:-scale-x-100" /></a>}
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="inline-flex min-h-10 items-center text-muted hover:text-accent-glow"><FiGithub size={17} /></a>}
                {project.playStoreUrl && <a href={project.playStoreUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 text-xs text-muted hover:text-accent-glow"><FaGooglePlay size={14} />Google Play</a>}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
