"use client";

import { FiArrowDown, FiArrowUpRight, FiFileText } from "react-icons/fi";
import { useApp } from "@/context/AppProviders";

interface DownloadCVButtonProps {
  href: string;
  label: string;
}

export default function DownloadCVButton({ href, label }: DownloadCVButtonProps) {
  const { lang } = useApp();
  const ar = lang === "ar";
  return (
    <div className="cv-feature relative mt-7 w-full max-w-[490px] overflow-hidden rounded-[24px] p-4 sm:mt-9 sm:p-6">
      <div aria-hidden="true" className="cv-orbit pointer-events-none absolute inset-0" />
      <div className="relative flex items-center gap-4 sm:gap-6">
        <div className="cv-paper-stack relative h-[102px] w-[76px] shrink-0 sm:h-[118px] sm:w-[88px]" aria-hidden="true" dir="ltr">
          <div className="cv-paper-back absolute inset-1 rounded-lg" />
          <div className="cv-paper absolute inset-1 flex flex-col gap-1.5 overflow-hidden rounded-lg p-2.5 sm:p-3">
            <FiFileText size={19} />
            <span className="text-[9px] font-black leading-tight">OBADA<br/>HUSSEIN</span>
            <span className="h-px w-full bg-current opacity-30" />
            <span className="h-1 w-full rounded-full bg-current opacity-20" />
            <span className="h-1 w-3/4 rounded-full bg-current opacity-20" />
            <span className="h-1 w-full rounded-full bg-current opacity-20" />
            <span className="absolute bottom-1.5 end-1.5 rounded bg-[#20252c] px-1 py-0.5 text-[8px] font-black tracking-wide text-white">PDF</span>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent-glow rtl:tracking-normal sm:text-xs">
            <span className="cv-beacon h-2 w-2 shrink-0 rounded-full bg-accent-glow" />
            {ar ? "السيرة الذاتية" : "RESUME / CV"}
          </span>
          <h3 className="mt-2 text-xl font-extrabold leading-tight text-fg sm:text-2xl">{ar ? "تعرّف على خبراتي" : "Get to know my work"}</h3>
          <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{ar ? "خبراتي ومهاراتي ومشاريعي في ملف واحد." : "Experience, skills and projects. All in one PDF."}</p>
        </div>
      </div>
      <div className="relative mt-5 flex flex-col gap-2">
        <a href={href} download="Obada Hussein - Full Stack Developer CV.pdf"
          className="cv-feature-download group relative isolate flex min-h-14 items-center justify-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-base font-extrabold transition-transform hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transform-none">
          <span aria-hidden="true" className="cv-cta-shine pointer-events-none absolute inset-0 -z-10" />
          <FiArrowDown className="cv-download-arrow shrink-0" size={22}/>
          {label}
        </a>
        <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center justify-center gap-1.5 text-xs font-semibold text-fg/80 transition-colors hover:text-accent-glow focus-visible:outline focus-visible:outline-accent">
          {ar ? "معاينة السيرة الذاتية" : "Preview CV"} <FiArrowUpRight size={14} className="rtl:-scale-x-100"/>
        </a>
      </div>
    </div>
  );
}
