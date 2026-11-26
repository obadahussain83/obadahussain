"use client";

import { useEffect, useState } from "react";
import { navLinks } from "@/data/navigation";
import { site } from "@/data/site";
import { useApp } from "@/context/AppProviders";
import ToggleControls from "@/components/ui/ToggleControls";
import BrandMark from "@/components/ui/BrandMark";

// Maps a nav href to its translation key.
const navKey: Record<string, keyof ReturnType<typeof useApp>["t"]["nav"]> = {
  "#home": "home",
  "#about": "about",
  "#skills": "skills",
  "#projects": "projects",
  "#reels": "reels",
  "#services": "services",
  "#experience": "experience",
  "#contact": "contact",
};

export default function Navbar() {
  const { t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("#home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll-spy: highlight the nav link for the section currently in view.
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter((el): el is Element => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the most-visible section that is intersecting.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(`#${visible.target.id}`);
      },
      // Center band of the viewport so the active link flips mid-section.
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open && window.innerWidth < 1280 ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleNav = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-accent/10 bg-night-900/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 w-full max-w-[1800px] items-center justify-between gap-3 px-5 sm:h-20 sm:px-8 xl:gap-5">
        {/* Brand */}
        <button
          onClick={() => handleNav("#home")}
          className="group flex shrink-0 items-center"
          title="Go to home"
          aria-label={site.name}
        >
          <BrandMark className="h-10 w-10 sm:h-11 sm:w-11" priority />
        </button>

        {/* Desktop links (on xl the logo sits at the page edge, so the links
            centre on the page instead of being pushed by it) */}
        <ul className="hidden min-w-0 flex-1 items-center justify-center gap-0 xl:flex 2xl:gap-1">
          {navLinks.map((link) => {
            const isActive = active === link.href;
            return (
              <li key={link.href}>
                <button
                  onClick={() => handleNav(link.href)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium 2xl:px-3 transition-colors ${
                    isActive
                      ? "text-accent-glow"
                      : "text-fg/80 hover:text-accent-glow"
                  }`}
                >
                  {t.nav[navKey[link.href]] ?? link.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent-gradient"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Controls + CTA + mobile toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <ToggleControls />

          <button
            onClick={() => handleNav("#contact")}
            className="hidden rounded-full bg-accent-gradient px-5 py-2.5 text-sm font-semibold text-night-900 shadow-glow-sm transition-transform duration-200 hover:scale-105 min-[1440px]:inline-flex"
          >
            {t.nav.cta}
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            className="glass-capsule relative inline-flex h-10 w-10 items-center justify-center rounded-full text-fg xl:hidden sm:h-11 sm:w-11"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {/* Lines morph into an X */}
            <span aria-hidden="true" className="relative block h-3.5 w-[18px]">
              <span
                className={`absolute inset-x-0 top-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-out ${
                  open ? "top-1/2 -translate-y-1/2 rotate-45 bg-accent-glow" : ""
                }`}
              />
              <span
                className={`absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-accent-glow transition-all duration-300 ease-out end-0 ${
                  open ? "w-0 opacity-0" : "w-2/3"
                }`}
              />
              <span
                className={`absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-out ${
                  open ? "bottom-1/2 translate-y-1/2 -rotate-45 bg-accent-glow" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="overflow-hidden border-t border-accent/10 bg-night-900/95 backdrop-blur-xl xl:hidden">
          <ul className="container-px flex flex-col gap-1 py-4">
            {navLinks.map((link) => {
              const isActive = active === link.href;
              return (
                <li key={link.href}>
                  <button
                    onClick={() => handleNav(link.href)}
                    aria-current={isActive ? "true" : undefined}
                    className={`flex w-full items-center gap-2 rounded-lg px-4 py-3 text-start text-base font-medium transition-colors ${
                      isActive
                        ? "bg-accent/[0.08] text-accent-glow"
                        : "text-fg/90 hover:bg-accent/[0.06] hover:text-fg"
                    }`}
                  >
                    {isActive && (
                      <span className="h-4 w-0.5 rounded-full bg-accent-gradient" />
                    )}
                    {t.nav[navKey[link.href]] ?? link.label}
                  </button>
                </li>
              );
            })}
            <li className="mt-3 flex justify-start">
              <button
                onClick={() => handleNav("#contact")}
                className="rounded-full bg-accent-gradient px-5 py-2.5 text-center text-sm font-semibold text-night-900 shadow-glow-sm"
              >
                {t.nav.cta}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
