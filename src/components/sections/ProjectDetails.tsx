"use client";

import Image from "next/image";
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub, FiLayers, FiGlobe } from "react-icons/fi";
import { FaGooglePlay } from "react-icons/fa";
import { projects } from "@/data/projects";
import { projectHighlights } from "@/data/projectHighlights";
import { useApp } from "@/context/AppProviders";
import ToggleControls from "@/components/ui/ToggleControls";
import BrandMark from "@/components/ui/BrandMark";

export default function ProjectDetails({ index }: { index: number }) {
  const { lang, t } = useApp();
  const ar = lang === "ar";
  const project = projects[index];
  const copy = t.projects.items[index];
  const title = copy?.title ?? project.title;
  const description = copy?.description ?? project.description;
  const highlights = projectHighlights[project.slug]?.[lang] ?? [];
  const related = projects.map((p, i) => ({ p, i })).filter(({ p, i }) => i !== index && p.tag === project.tag).slice(0, 3);
  const prev = projects[index - 1];
  const next = projects[index + 1];
  const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors";
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-card/10 bg-night-900/95 backdrop-blur-xl">
        <div className="container-px flex min-h-16 items-center justify-between gap-3 sm:min-h-20">
          <a href={ar ? "/#projects" : "/en#projects"} className="group inline-flex items-center gap-2 text-sm font-medium text-fg hover:text-accent-glow">
            <BrandMark className="h-9 w-9" />
            <span className="hidden sm:inline">{ar ? "العودة للأعمال" : "Back to portfolio"}</span>
          </a>
          <ToggleControls />
        </div>
      </header>
      <main className="container-px py-8 sm:py-14">
        <a href={ar ? "/#projects" : "/en#projects"} className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted hover:text-fg">
          <FiArrowLeft className="rtl:rotate-180" />{ar ? "جميع المشاريع" : "All projects"}
        </a>
        <section className="mt-6 grid items-start gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-12">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              {project.tag && <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent-glow">{t.projects.tags[project.tag]}</span>}
              <span className="font-mono text-xs tabular-nums text-muted" dir="ltr">{String(index + 1).padStart(2, "0")} / {projects.length}</span>
            </div>
            <h1 className="break-words text-3xl font-bold tracking-tight text-fg sm:text-5xl lg:text-6xl">{title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {project.liveUrl && <a className={action + " bg-accent-gradient text-night-900 shadow-glow-sm"} href={project.liveUrl} target="_blank" rel="noopener noreferrer">{ar ? "زيارة الموقع" : "Visit live site"}<FiArrowUpRight className="rtl:-scale-x-100" /></a>}
              {project.playStoreUrl && <a className={action + " border border-card/15 text-fg"} href={project.playStoreUrl} target="_blank" rel="noopener noreferrer"><FaGooglePlay />Google Play</a>}
              {project.githubUrl && <a className={action + " border border-card/15 text-fg"} href={project.githubUrl} target="_blank" rel="noopener noreferrer"><FiGithub />GitHub</a>}
            </div>
          </div>
          <aside className="surface rounded-2xl border border-card/10 p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-fg"><FiLayers className="text-accent-glow" />{ar ? "معلومات المشروع" : "Project information"}</h2>
            <dl className="mt-4 space-y-4 text-sm">
              {project.tag && <div><dt className="text-muted">{ar ? "نوع المشروع" : "Project type"}</dt><dd className="mt-1 font-semibold text-fg">{t.projects.tags[project.tag]}</dd></div>}
              {project.liveUrl && <div><dt className="text-muted">{ar ? "الموقع" : "Website"}</dt><dd className="mt-1 break-all text-fg" dir="ltr"><a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent-glow">{new URL(project.liveUrl).hostname}</a></dd></div>}
              {project.technologies.length > 0 && <div><dt className="text-muted">{ar ? "التقنيات" : "Technologies"}</dt><dd className="mt-2 flex flex-wrap gap-2">{project.technologies.map(tech => <span key={tech} className="rounded-lg border border-card/15 px-2.5 py-1 font-medium text-fg">{tech}</span>)}</dd></div>}
            </dl>
          </aside>
        </section>
        {project.image && <section className="mt-10 sm:mt-14">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted"><FiGlobe className="text-accent-glow" />{ar ? "معاينة المشروع" : "Project preview"}</div>
          <div className="overflow-hidden rounded-2xl border border-card/15 bg-night-800 shadow-lg">
            <div className="flex items-center gap-1.5 border-b border-card/10 px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-red-400"/><span className="h-2 w-2 rounded-full bg-amber-400"/><span className="h-2 w-2 rounded-full bg-emerald-400"/>
              <span className="mx-auto truncate px-3 text-xs text-muted" dir="ltr">{project.liveUrl ? new URL(project.liveUrl).hostname : project.title}</span>
            </div>
            <Image src={project.image} alt={title} width={1440} height={900} sizes="(max-width: 768px) 100vw, 1200px" className="block h-auto max-h-[80vh] w-full object-contain" priority />
          </div>
        </section>}
        {highlights.length > 0 && <section className="mt-10 sm:mt-14">
          <h2 className="mb-4 text-2xl font-bold text-fg">{ar ? "المميزات الرئيسية" : "Key features"}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((feature, i) => <div key={feature} className="surface flex items-center gap-3 rounded-xl border border-card/10 p-4">
              <span className="font-mono text-xs font-semibold text-accent-glow" dir="ltr">{String(i+1).padStart(2,"0")}</span>
              <span className="font-medium text-fg">{feature}</span>
            </div>)}
          </div>
        </section>}
        <nav aria-label={ar ? "التنقل بين المشاريع" : "Project navigation"} className="mt-10 grid grid-cols-2 gap-3 border-t border-card/10 pt-6 sm:mt-14">
          {prev ? <a href={(ar ? "" : "/en") + "/projects/" + prev.slug} className="group min-w-0 rounded-xl border border-card/10 p-4 hover:border-accent/40"><span className="flex items-center gap-2 text-xs text-muted"><FiArrowLeft className="rtl:rotate-180" />{ar ? "السابق" : "Previous"}</span><span className="mt-2 block break-words font-semibold text-fg">{t.projects.items[index - 1]?.title ?? prev.title}</span></a> : <div />}
          {next ? <a href={(ar ? "" : "/en") + "/projects/" + next.slug} className="group min-w-0 rounded-xl border border-card/10 p-4 text-end hover:border-accent/40"><span className="flex items-center justify-end gap-2 text-xs text-muted">{ar ? "التالي" : "Next"}<FiArrowRight className="rtl:rotate-180" /></span><span className="mt-2 block break-words font-semibold text-fg">{t.projects.items[index + 1]?.title ?? next.title}</span></a> : <div />}
        </nav>
        {related.length > 0 && <section className="mt-12 sm:mt-16">
          <h2 className="mb-5 text-2xl font-bold text-fg">{ar ? "مشاريع أخرى" : "More projects"}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map(({p,i}) => <a key={p.slug} href={(ar ? "" : "/en") + "/projects/" + p.slug} className="surface group overflow-hidden rounded-xl border border-card/10 hover:border-accent/40">
              {p.image && <div className="relative aspect-[16/10] bg-night-800"><Image src={p.image} alt={t.projects.items[i]?.title ?? p.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover object-top" /></div>}
              <div className="flex items-center justify-between gap-2 p-4 font-semibold text-fg">{t.projects.items[i]?.title ?? p.title}<FiArrowUpRight className="shrink-0 text-accent-glow rtl:-scale-x-100" /></div>
            </a>)}
          </div>
        </section>}
      </main>
    </>
  );
}
