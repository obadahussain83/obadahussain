"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { FiDownload, FiExternalLink, FiRefreshCw, FiTerminal, FiCheck, FiFileText } from "react-icons/fi";
import { useApp } from "@/context/AppProviders";

interface DownloadCVButtonProps {
  href: string;
  label: string;
}

const lines = [
  { text: "$ whoami", kind: "command" },
  { text: "Obada Hussein", kind: "output" },
  { text: "Full Stack Developer", kind: "muted" },
  { text: "$ fetch --resume", kind: "command" },
  { text: "resume.pdf · Ready", kind: "success" },
] as const;

export default function DownloadCVButton({ href, label }: DownloadCVButtonProps) {
  const { lang } = useApp();
  const ar = lang === "ar";
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reducedMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [step, setStep] = useState({ line: 0, chars: 0 });

  useEffect(() => {
    if (!inView || reducedMotion) return;
    let line = 0;
    let chars = 0;
    let timer: ReturnType<typeof setTimeout>;
    setStep({ line, chars });
    const next = () => {
      if (line >= lines.length) return;
      const current = lines[line];
      if (current.kind === "command" && chars < current.text.length) {
        chars++;
        setStep({ line, chars });
        timer = setTimeout(next, 36);
      } else {
        setStep({ line, chars: current.text.length });
        line++;
        chars = 0;
        timer = setTimeout(next, current.kind === "command" ? 200 : 170);
      }
    };
    timer = setTimeout(next, 180);
    return () => clearTimeout(timer);
  }, [inView, reducedMotion, run]);

  const finished = Boolean(reducedMotion) || step.line === lines.length - 1;
  return (
    <div ref={ref} className="cv-terminal relative mt-7 w-full max-w-none overflow-hidden rounded-2xl border border-accent/25 sm:mt-9">
      <div dir="ltr" className="flex min-w-0 items-center gap-3 border-b border-card/10 bg-card/[.045] px-4 py-1.5">
        <div aria-hidden="true" className="flex shrink-0 gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6057]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 font-mono text-[10px] text-muted sm:text-xs">
          <FiTerminal className="shrink-0 text-accent-glow" />
          <span className="truncate">obada@portfolio:~</span>
        </div>
        <button type="button" onClick={() => setRun(n => n + 1)} aria-label={ar ? "إعادة تشغيل الحركة" : "Replay animation"} title={ar ? "إعادة تشغيل الحركة" : "Replay animation"} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition hover:bg-card/10 hover:text-accent-glow focus-visible:outline focus-visible:outline-accent">
          <FiRefreshCw size={15} />
        </button>
      </div>
      <div className="cv-terminal-content">
      <div dir="ltr" aria-hidden="true" className="cv-terminal-log min-w-0 space-y-0.5 px-4 py-3 font-mono text-[12px] leading-5 sm:px-5">
        {lines.map((line, i) => {
          const shown = reducedMotion || i < step.line ? line.text : i === step.line ? line.text.slice(0, step.chars) : "";
          return <div key={i} className={"min-h-5 break-words " + (line.kind === "command" ? "font-semibold text-accent-glow" : line.kind === "success" ? "text-emerald-500" : line.kind === "muted" ? "text-muted" : "font-semibold text-fg")}>
            {line.kind === "success" && shown && <FiCheck className="me-1 inline" />}
            {shown}{!finished && i === step.line && <span className="ms-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-accent-glow motion-safe:animate-pulse" />}
          </div>;
        })}
      </div>
      <p className="sr-only">{ar ? "السيرة الذاتية لعبادة حسين، مطور Full Stack" : "Obada Hussein, Full Stack Developer resume"}</p>
      <div className="cv-terminal-actions relative min-w-0 border-t border-card/10 px-4 py-3">
        <div dir="ltr" className="mb-3 flex items-center justify-between gap-2 font-mono text-[10px] text-muted">
          <span className="flex min-w-0 items-center gap-1.5"><FiFileText className="shrink-0 text-accent-glow" /><span className="truncate">resume.pdf</span></span>
          <span className="flex shrink-0 items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> PDF / READY</span>
        </div>
        <div className="cv-terminal-buttons grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-2">
          <a href={href} download="Obada Hussein - Full Stack Developer CV.pdf" className="cv-terminal-download group flex min-h-10 min-w-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-center text-sm font-extrabold transition hover:-translate-y-0.5 active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transform-none">
            <FiDownload size={18} className="shrink-0" />{label}
          </a>
          <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-10 min-w-0 items-center justify-center gap-2 rounded-lg border border-card/15 px-3 py-2 text-sm font-semibold text-fg transition hover:border-accent/50 hover:text-accent-glow focus-visible:outline focus-visible:outline-accent">
            {ar ? "معاينة" : "Preview"}<FiExternalLink size={14} className="shrink-0" />
          </a>
        </div>
      </div>
      </div>
    </div>
  );
}
