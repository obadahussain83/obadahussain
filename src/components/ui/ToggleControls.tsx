"use client";

import { motion } from "framer-motion";
import { FiSun, FiMoon, FiCheck, FiChevronDown } from "react-icons/fi";
import { useEffect, useRef, useState } from "react";
import { useApp, type Palette } from "@/context/AppProviders";

const LANGS = [
  { code: "en", label: "EN", name: "English" },
  { code: "ar", label: "ع", name: "العربية" },
] as const;

export const COLORS: { id: Palette; en: string; ar: string; color: string }[] = [
  { id: "silver", en: "Titanium Silver", ar: "فضي تيتانيوم", color: "#C4CBD4" },
  { id: "gold", en: "Classic Gold", ar: "ذهبي كلاسيكي", color: "#F59E0B" },
  { id: "blue", en: "Midnight Blue", ar: "أزرق سماوي", color: "#38BDF8" },
  { id: "purple", en: "Electric Purple", ar: "بنفسجي", color: "#A78BFA" },
  { id: "emerald", en: "Emerald Green", ar: "أخضر زمردي", color: "#34D399" },
  { id: "lime", en: "Neon Lime", ar: "أخضر ليموني", color: "#C5F82A" },
];

export default function ToggleControls({
  className = "",
}: {
  className?: string;
}) {
  const { lang, theme, toggleTheme, toggleLang, palette, setPalette } = useApp();
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!picker.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  const isDark = theme === "dark";

  return (
    <div
      className={`glass-capsule flex items-center gap-1 rounded-full p-1 ${className}`}
    >
      {/* Language: segmented switch with a sliding pill */}
      <div role="radiogroup" aria-label="Language" className="flex items-center">
        {LANGS.map(({ code, label, name }) => {
          const active = lang === code;
          return (
            <button
              key={code}
              role="radio"
              aria-checked={active}
              aria-label={name}
              onClick={() => !active && toggleLang()}
              className={`relative h-8 min-w-[2.25rem] rounded-full px-2.5 text-xs font-bold tracking-wide transition-colors duration-300 sm:h-9 sm:min-w-[2.5rem] ${
                active ? "text-night-900" : "text-muted hover:text-fg"
              } ${code === "ar" ? "font-serif text-sm" : ""}`}
            >
              {active && (
                <motion.span
                  layoutId="lang-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-accent-gradient shadow-glow-sm"
                />
              )}
              <span className="relative">{label}</span>
            </button>
          );
        })}
      </div>

      <span aria-hidden="true" className="h-5 w-px bg-card/10" />

      <div ref={picker} className="relative">
        <button ref={trigger} type="button" onClick={() => setOpen(v => !v)}
          aria-expanded={open} aria-controls="palette-options"
          aria-label={lang === "ar" ? "اختيار ألوان الموقع" : "Choose site colors"}
          title={lang === "ar" ? "اختيار الألوان" : "Choose colors"}
          className="relative inline-flex h-8 items-center justify-center gap-1.5 rounded-full px-2 text-fg hover:bg-card/[0.06] sm:h-9">
          <span aria-hidden="true" className="flex -space-x-1.5" dir="ltr">
            {["#38BDF8", "#A78BFA", "#F59E0B"].map(c => (
              <span key={c} className="h-3 w-3 rounded-full ring-1 ring-night-900" style={{ backgroundColor: c }} />
            ))}
          </span>
          <span className="hidden text-xs font-semibold min-[380px]:inline">{lang === "ar" ? "الألوان" : "Colors"}</span>
          <FiChevronDown size={12} aria-hidden="true" className="hidden text-muted sm:block" />
        </button>
        {open && (
          <div id="palette-options" role="group" aria-label={lang === "ar" ? "ألوان الموقع" : "Site colors"}
            className="absolute end-0 top-full z-[70] mt-3 w-52 max-w-[calc(100vw-2rem)] rounded-2xl border border-card/15 bg-night-800 p-2 shadow-xl">
            <p className="px-3 py-2 text-xs font-semibold text-muted">{lang === "ar" ? "اختر لونك المفضل" : "Choose your color"}</p>
            {COLORS.map(c => (
              <button key={c.id} type="button" aria-pressed={palette === c.id}
                onClick={() => { setPalette(c.id); setOpen(false); trigger.current?.focus(); }}
                className={`flex min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-sm transition-colors ${palette === c.id ? "bg-accent/10 text-fg" : "text-muted hover:bg-card/[0.06] hover:text-fg"}`}>
                <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border border-card/20" style={{ backgroundColor: c.color }} />
                <span className="flex-1">{lang === "ar" ? c.ar : c.en}</span>
                {palette === c.id && <FiCheck size={15} className="text-accent-glow" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Theme: sun/moon crossfade */}
      <button
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="group relative inline-flex h-8 w-8 items-center justify-center rounded-full text-accent-glow transition-colors duration-300 hover:bg-card/[0.06] sm:h-9 sm:w-9"
      >
        <FiMoon
          size={16}
          className={`absolute transition-all duration-500 ease-out ${
            isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          }`}
        />
        <FiSun
          size={16}
          className={`absolute transition-all duration-500 ease-out ${
            isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
        />
      </button>
    </div>
  );
}
