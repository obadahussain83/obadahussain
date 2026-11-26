"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiChevronDown, FiChevronUp, FiMaximize, FiPause, FiPlay, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { reels } from "@/data/reels";
import Reveal from "@/components/ui/Reveal";
import { useApp } from "@/context/AppProviders";

const reelInfo = [
  { en: "A quick tour of the portfolio and its interactive design.", ar: "جولة سريعة داخل الموقع الشخصي وتصميمه التفاعلي.", href: "/#home" },
  { en: "A look at Addha, the scorekeeping app for card games.", ar: "تعرّف على تطبيق أضحى لحساب نتائج ألعاب الورق.", href: "/projects/addha" },
  { en: "A preview of animated digital invitations and their mobile experience.", ar: "معاينة الدعوات الرقمية التفاعلية وتجربتها على الموبايل.", href: "/projects/digital-invitations" },
];

export default function Reels() {
  const { t, lang } = useApp();
  const ar = lang === "ar";
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const phoneRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const expandRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const wasOpen = useRef(false);
  const isOpen = open !== null;
  const current = reels[active];
  const info = reelInfo[active];
  const title = t.reels.items[active]?.title ?? "";
  const control = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-card/15 text-fg transition-colors hover:border-accent/50 hover:text-accent-glow focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

  const select = useCallback((i: number) => {
    setActive((i + reels.length) % reels.length);
    setPaused(false);
    setProgress(0);
  }, []);

  useEffect(() => {
    const el = phoneRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.45), { threshold: [0, 0.45] });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      if (!inView || isOpen || paused || document.hidden || reduceMotion) video.pause();
      else video.play().catch(() => { setPaused(true); });
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => { document.removeEventListener("visibilitychange", sync); video.pause(); };
  }, [active, inView, isOpen, paused, reduceMotion]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setPaused(false);
      video.play().catch(() => setPaused(true));
    } else {
      video.pause();
      setPaused(true);
    }
  };

  const openAt = () => {
    history.pushState({ reelViewer: true }, "");
    wasOpen.current = true;
    setOpen(active);
  };
  const close = useCallback(() => history.back(), []);
  useEffect(() => {
    if (!isOpen) {
      if (wasOpen.current) expandRef.current?.focus({ preventScroll: true });
      return;
    }
    const onPop = () => setOpen(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isOpen]);

  return (
    <section id="reels" className="relative overflow-hidden py-12 sm:py-32">
      <div className="container-px">
        <Reveal className="mb-7 max-w-2xl text-start sm:mb-12">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.25em] text-accent-glow sm:mb-4">{t.reels.eyebrow}</span>
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">{t.reels.title}</h2>
          <p className="mt-3 text-base leading-[1.7] text-muted sm:mt-5 sm:text-lg">{t.reels.description}</p>
        </Reveal>

        <div className="relative mx-auto grid max-w-6xl items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,340px)_minmax(0,1fr)] lg:gap-10">
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[420px] w-[420px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[100px]" />

          {/* Video information */}
          <div className="order-2 min-w-0 text-center lg:order-1 lg:text-start">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={active} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                <div className="mb-3 flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-widest text-accent-glow lg:justify-start" dir="ltr">
                  <span className="h-px w-7 bg-accent" /> REEL {String(active + 1).padStart(2, "0")} / {String(reels.length).padStart(2, "0")}
                </div>
                <h3 className="text-2xl font-bold leading-tight text-fg sm:text-3xl lg:text-4xl">{title}</h3>
                {info && <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base lg:mx-0">{ar ? info.ar : info.en}</p>}
                {info && <a href={ar ? info.href : "/en" + (info.href === "/#home" ? "#home" : info.href)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-5 text-sm font-semibold text-fg transition-colors hover:border-accent/60 hover:bg-accent/20">{ar ? "شاهد المشروع" : "Explore project"}<FiArrowUpRight className="text-accent-glow rtl:-scale-x-100" /></a>}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* In-page vertical player, with a theme-aware phone frame */}
          <div className="order-1 flex min-w-0 flex-col items-center lg:order-2">
            <div ref={phoneRef} className="reel-phone relative w-[min(78vw,310px,calc(64svh*9/16))] min-w-[210px] sm:w-[min(340px,calc(73svh*9/16))]">
              <div className="reel-phone-screen relative aspect-[9/16] overflow-hidden bg-black">
                <div aria-hidden="true" className="reel-phone-island pointer-events-none absolute left-1/2 top-2.5 z-20 -translate-x-1/2"><span /></div>
                <div className="absolute inset-0 touch-none"
                  onPointerDown={(e) => { if (e.button !== 0) return; swipe.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
                  onPointerCancel={() => { swipe.current = null; }}
                  onPointerUp={(e) => {
                    const start = swipe.current; swipe.current = null;
                    if (!start) return;
                    const dx = e.clientX - start.x, dy = e.clientY - start.y;
                    if (Math.abs(dy) > 32 && Math.abs(dy) >= Math.abs(dx)) select(active + (dy < 0 ? 1 : -1));
                    else if (Math.abs(dx) > 32) select(active + (dx < 0 ? 1 : -1));
                    else if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) togglePlay();
                  }}
                >
                  <motion.video key={current.video} ref={videoRef} src={current.video} poster={current.poster}
                    muted={muted} playsInline loop preload={inView ? "metadata" : "none"}
                    aria-label={title}
                    initial={reduceMotion ? false : { opacity: 0.4, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
                    onTimeUpdate={(e) => { const v = e.currentTarget; setProgress(v.duration ? v.currentTime / v.duration : 0); }}
                    className="h-full w-full object-contain" />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-6 pt-16 text-white">
                  <p className="text-sm font-semibold">{title}</p>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/30"><div className="h-full rounded-full bg-white" style={{ width: progress * 100 + "%" }} /></div>
                </div>
                <div className="absolute end-2 top-11 z-20 flex flex-col gap-2">
                  <button type="button" onClick={() => setMuted(v => !v)} aria-label={muted ? t.reels.unmute : t.reels.mute} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white">{muted ? <FiVolumeX /> : <FiVolume2 />}</button>
                  <button ref={expandRef} type="button" onClick={openAt} aria-label={ar ? "ملء الشاشة" : "Fullscreen"} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white"><FiMaximize /></button>
                  <button type="button" onClick={togglePlay} aria-label={paused || reduceMotion ? t.reels.play : (ar ? "إيقاف مؤقت" : "Pause")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white">{paused || reduceMotion ? <FiPlay /> : <FiPause />}</button>
                </div>
                {paused && <button type="button" onClick={togglePlay} aria-label={t.reels.play} className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur"><FiPlay size={22}/></button>}
                <div aria-hidden="true" className="reel-phone-glass pointer-events-none absolute inset-0 z-10" />
                <div aria-hidden="true" className="pointer-events-none absolute bottom-[6px] left-1/2 z-20 h-[3px] w-[30%] -translate-x-1/2 rounded-full bg-white/75" />
              </div>
              <span aria-hidden="true" className="reel-phone-button reel-phone-power" />
              <span aria-hidden="true" className="reel-phone-button reel-phone-silent" />
              <span aria-hidden="true" className="reel-phone-button reel-phone-volume-up" />
              <span aria-hidden="true" className="reel-phone-button reel-phone-volume-down" />
            </div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button type="button" onClick={() => select(active - 1)} aria-label={t.reels.prev} className={control}><FiChevronUp size={20}/></button>
              <span className="text-xs tabular-nums text-muted" dir="ltr">{active + 1} / {reels.length}</span>
              <button type="button" onClick={() => select(active + 1)} aria-label={t.reels.next} className={control}><FiChevronDown size={20}/></button>
            </div>
            <p className="mt-2 text-center text-xs text-muted">{ar ? "اسحب على الفيديو أو استخدم الأسهم" : "Swipe on the video or use the arrows"}</p>
          </div>

          {/* Playlist: compact previews instead of duplicate playing videos */}
          <div className="order-3 min-w-0 lg:order-3">
            <div className="mb-3 hidden text-xs font-semibold uppercase tracking-widest text-muted lg:block">{ar ? "اختر الفيديو" : "Watch next"}</div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-1">
              {reels.map((reel, i) => (
                <button type="button" key={reel.video} aria-pressed={active === i} onClick={() => select(i)}
                  className={`group flex min-w-0 flex-col items-center gap-2 rounded-2xl border p-2 text-start transition-colors lg:flex-row lg:gap-3 lg:p-3 ${active === i ? "border-accent/50 bg-accent/10" : "border-card/10 bg-card/[0.025] hover:border-accent/30"}`}>
                  <div className="relative aspect-[9/16] w-12 shrink-0 overflow-hidden rounded-lg bg-black sm:w-14">
                    <img src={reel.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-black/25 text-white"><FiPlay size={17}/></span>
                  </div>
                  <div className="min-w-0 text-center lg:text-start">
                    <span className="block text-[10px] font-mono text-accent-glow" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
                    <span className="block break-words text-xs font-semibold leading-snug text-fg sm:text-sm">{t.reels.items[i]?.title ?? ""}</span>
                    {active === i && <span className="mt-1 hidden text-xs text-muted lg:block">{ar ? "الفيديو الحالي" : "Now selected"}</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {open !== null && <ReelViewer start={open} onClose={close} />}
    </section>
  );
}

/* Fullscreen viewer: vertical swipe between reels like Reels/Shorts ------- */
function ReelViewer({ start, onClose }: { start: number; onClose: () => void }) {
  const { t } = useApp();
  const scroller = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(start);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hint, setHint] = useState(reels.length > 1);
  const [mounted, setMounted] = useState(false);

  // Lock page scroll, jump to the tapped reel, focus the close button.
  useEffect(() => {
    setMounted(true);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    if (!mounted) return;
    const el = scroller.current;
    if (el) el.scrollTop = start * el.clientHeight;
    closeBtn.current?.focus();
    const id = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(id);
  }, [mounted, start]);

  // The slide that is mostly on screen is the active one.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root: el, threshold: 0.6 },
    );
    el.querySelectorAll("[data-index]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [mounted]);

  // Play only the active reel, from the start.
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i !== active) {
        v.pause();
        return;
      }
      v.currentTime = 0;
      v.muted = muted;
      setPaused(false);
      setProgress(0);
      v.play().catch(() => {
        // Browsers may refuse sound without a fresh tap: fall back to muted.
        v.muted = true;
        setMuted(true);
        v.play().catch(() => setPaused(true));
      });
    });
    // `muted` is applied separately below; restarting on mute toggle is unwanted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, mounted]);

  useEffect(() => {
    const v = videos.current[active];
    if (v) v.muted = muted;
  }, [muted, active]);

  const go = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ top: dir * el.clientHeight, behavior: "smooth" });
  };

  const togglePlay = () => {
    const v = videos.current[active];
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        go(-1);
      } else if (e.key === " " || e.key === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "m") setMuted((m) => !m);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.reels.title}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black sm:bg-black/90 sm:backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={scroller}
        className="relative h-[100dvh] w-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:h-[92dvh] sm:w-auto sm:aspect-[9/16] sm:rounded-3xl sm:shadow-2xl"
      >
        {reels.map((reel, i) => {
          const title = t.reels.items[i]?.title ?? "";
          return (
            <div key={reel.video} data-index={i} className="relative h-full w-full snap-start snap-always bg-black">
              <video
                ref={(el) => {
                  videos.current[i] = el;
                }}
                src={reel.video}
                poster={reel.poster}
                preload={Math.abs(i - active) <= 1 ? "auto" : "none"}
                playsInline
                loop
                onClick={togglePlay}
                onTimeUpdate={(e) => {
                  if (i === active) {
                    const v = e.currentTarget;
                    setProgress(v.duration ? v.currentTime / v.duration : 0);
                  }
                }}
                aria-label={title}
                className="h-full w-full cursor-pointer object-contain"
              />

              {i === active && paused && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={`${t.reels.play}: ${title}`}
                  className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur"
                >
                  <FiPlay className="ms-1 h-8 w-8" />
                </button>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-20">
                <p className="text-base font-semibold text-white">{title}</p>
                <p className="mt-1 text-xs text-white/60">
                  <span dir="ltr">
                    {i + 1} / {reels.length}
                  </span>
                </p>
                <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-white transition-[width] duration-300 ease-linear"
                    style={{ width: `${(i === active ? progress : 0) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Top controls, kept clear of the notch */}
      <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? t.reels.unmute : t.reels.mute}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
        >
          {muted ? <FiVolumeX className="h-5 w-5" /> : <FiVolume2 className="h-5 w-5" />}
        </button>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label={t.reels.close}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25"
        >
          <FiX className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop: step buttons beside the frame */}
      {reels.length > 1 && (
        <div className="fixed end-8 top-1/2 hidden -translate-y-1/2 flex-col gap-3 sm:flex">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={active === 0}
            aria-label={t.reels.prev}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-30"
          >
            <FiChevronUp className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={active === reels.length - 1}
            aria-label={t.reels.next}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 disabled:opacity-30"
          >
            <FiChevronDown className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* Phone: one-time swipe hint */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-x-0 bottom-28 flex flex-col items-center gap-1 text-sm font-medium text-white transition-opacity duration-500 sm:hidden ${hint ? "opacity-100" : "opacity-0"}`}
      >
        <FiChevronUp className="h-6 w-6 animate-bounce" />
        {t.reels.swipe}
      </div>
    </div>,
    document.body,
  );
}
