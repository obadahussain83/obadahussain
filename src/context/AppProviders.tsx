"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { dict, type Lang } from "@/i18n/dict";

type Theme = "dark" | "light";
export const PALETTES = ["silver", "gold", "blue", "purple", "emerald", "lime"] as const;
export type Palette = (typeof PALETTES)[number];
export const DEFAULT_PALETTE: Palette = "silver";

interface AppContextValue {
  lang: Lang;
  theme: Theme;
  palette: Palette;
  setPalette: (palette: Palette) => void;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (typeof dict)["en"];
}

const AppContext = createContext<AppContextValue | null>(null);

const applyDocument = (lang: Lang, theme: Theme) => {
  const el = document.documentElement;
  el.setAttribute("data-theme", theme);
  el.setAttribute("lang", lang);
  el.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
};

export default function AppProviders({
  children,
  initialLang,
}: {
  children: React.ReactNode;
  initialLang: Lang;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>("light");
  const [palette, updatePalette] = useState<Palette>(DEFAULT_PALETTE);

  // Hydrate from the values the inline script already applied to <html>.
  useEffect(() => {
    const el = document.documentElement;
    const savedLang = (el.getAttribute("lang") as Lang) || "ar";
    const savedTheme = el.getAttribute("data-theme") === "dark" ? "dark" : "light";
    setLang(savedLang);
    setTheme(savedTheme);
    const savedPalette = el.getAttribute("data-palette") as Palette;
    if (PALETTES.includes(savedPalette)) updatePalette(savedPalette);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === "en" ? "ar" : "en";
      try {
        localStorage.setItem("lang", next);
      } catch {}
      // The middleware reads this to serve the matching prerendered page.
      document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
      applyDocument(next, theme);
      return next;
    });
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch {}
      applyDocument(lang, next);
      return next;
    });
  }, [lang]);

  const setPalette = useCallback((next: Palette) => {
    if (!PALETTES.includes(next)) return;
    document.documentElement.setAttribute("data-palette", next);
    try { localStorage.setItem("palette", next); } catch {}
    updatePalette(next);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      theme,
      palette,
      setPalette,
      toggleLang,
      toggleTheme,
      t: dict[lang] as (typeof dict)["en"],
    }),
    [lang, theme, palette, setPalette, toggleLang, toggleTheme]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProviders");
  return ctx;
}
