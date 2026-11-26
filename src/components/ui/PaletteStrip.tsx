"use client";

import { FiCheck } from "react-icons/fi";
import { useApp } from "@/context/AppProviders";
import { COLORS } from "@/components/ui/ToggleControls";

export default function PaletteStrip() {
  const { lang, palette, setPalette } = useApp();
  return (
    <div role="group" aria-label={lang === "ar" ? "غير لون الموقع" : "Change site colors"}
      className="glass-capsule flex max-w-full items-center gap-2 rounded-full px-3 py-1 sm:gap-3 sm:px-4">
      <span className="whitespace-nowrap text-[10px] font-semibold text-fg sm:text-xs">
        {lang === "ar" ? "جرب ألوان الموقع" : "Try a new color"}
      </span>
      <div className="flex items-center gap-0.5 sm:gap-1" dir="ltr">
        {COLORS.map(c => (
          <button key={c.id} type="button" aria-pressed={palette === c.id}
            aria-label={lang === "ar" ? c.ar : c.en} title={lang === "ar" ? c.ar : c.en}
            onClick={() => setPalette(c.id)}
            className="group relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent sm:h-8 sm:w-8">
            <span className={`flex h-4 w-4 items-center justify-center rounded-full border border-black/10 transition-transform group-hover:scale-110 sm:h-5 sm:w-5 ${palette === c.id ? "ring-2 ring-fg/70 ring-offset-2 ring-offset-night-900" : ""}`}
              style={{ backgroundColor: c.color }}>
              {palette === c.id && <FiCheck size={12} className="text-black" aria-hidden="true" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
