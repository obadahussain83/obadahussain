"use client";

import { FiDownload, FiArrowUpRight, FiFileText } from "react-icons/fi";
import { useApp } from "@/context/AppProviders";

interface DownloadCVButtonProps {
  href: string;
  label: string;
}

export default function DownloadCVButton({ href, label }: DownloadCVButtonProps) {
  const { lang } = useApp();
  const ar = lang === "ar";

  return (
    <div className="group mx-auto mt-7 flex w-full max-w-2xl flex-wrap items-center gap-4 rounded-2xl border border-card/15 bg-card/[0.035] p-4 backdrop-blur-sm transition duration-300 hover:border-fg/30 sm:mt-10 sm:p-5">
      <div aria-hidden="true" className="relative flex h-[76px] w-[57px] shrink-0 -rotate-6 flex-col items-center justify-center gap-1 rounded-md border border-fg/25 bg-card/[0.08] text-fg shadow-lg transition duration-500 group-hover:rotate-0">
        <div className="absolute end-0 top-0 h-3 w-3 rounded-bl-sm border-b border-s border-fg/25 bg-card/10" />
        <FiFileText size={22} />
        <span className="font-mono text-xs font-bold tracking-wider">CV</span>
        <div className="h-px w-7 bg-fg/30" />
        <span className="font-mono text-[8px] tracking-widest text-muted">PDF</span>
      </div>
      <div className="min-w-0 flex-1">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">Curriculum vitae</span>
        <h3 className="mt-1 text-lg font-bold text-fg">{ar ? "السيرة الذاتية" : "My resume"}</h3>
        <p className="mt-1 text-xs text-muted sm:text-sm">Obada Hussein · Full Stack Developer</p>
      </div>
      <div className="flex w-full items-center gap-2 sm:w-auto">
        <a href={href} download="Obada Hussein - Full Stack Developer CV.pdf" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-fg px-4 py-2.5 text-sm font-bold transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:flex-none" style={{ color: "rgb(var(--bg))" }} aria-label={label}>
          <FiDownload size={16} />{ar ? "تحميل CV" : "Download CV"}
        </a>
        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-fg/15 px-3 text-sm text-fg transition hover:border-fg/50 hover:bg-card/10 focus-visible:outline focus-visible:outline-accent" aria-label={ar ? "معاينة السيرة الذاتية" : "Preview resume"}>
          {ar ? "معاينة" : "Preview"}<FiArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
