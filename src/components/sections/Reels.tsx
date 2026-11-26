"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiChevronDown, FiChevronUp, FiPlay, FiVolume2, FiVolumeX, FiX } from "react-icons/fi";
import { reels, type Reel } from "@/data/reels";
import Reveal from "@/components/ui/Reveal";
import { useApp } from "@/context/AppProviders";

export default function Reels() {
  const { t } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Phone carousel: track which card is centred for the dots.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root: row, threshold: 0.6 },
    );
    row.querySelectorAll("[data-index]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // The viewer owns a history entry, so the phone's back button closes it.
  // Closing from the UI goes back too, which lands in the same handler.
  const lastOpened = useRef<number | null>(null);
  const openAt = (i: number) => {
    history.pushState({ reelViewer: true }, "");
    lastOpened.current = i;
    setOpen(i);
  };
  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) {
      // Hand focus back to the card that opened the viewer, after the
      // router has finished restoring the history entry.
      const i = lastOpened.current;
      if (i === null) return;
      const id = setTimeout(() => cardRefs.current[i]?.focus({ preventScroll: true }), 80);
      return () => clearTimeout(id);
    }
    const onPop = () => setOpen(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isOpen]);
  const close = useCallback(() => history.back(), []);

  return (
    <section id="reels" className="relative overflow-hidden py-12 sm:py-32">
      <div className="container-px">
        <Reveal className="mb-5 max-w-2xl text-start sm:mb-12">
          <span className="mb-2 flex items-center sm:mb-4 gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent-glow">
            {t.reels.eyebrow}
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">
            {t.reels.title}
          </h2>
          <p className="mt-3 text-base sm:mt-5 leading-[1.7] text-muted sm:text-lg">
            {t.reels.description}
          </p>
        </Reveal>

        {/* Swipeable row on phones; centred rows from tablet up, so any count lays out evenly */}
        <div
          ref={rowRef}
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:px-0"
        >
          {reels.map((reel, i) => (
            <div key={reel.video} data-index={i} className="w-[64%] shrink-0 snap-center sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]">
              <Reveal delay={i * 0.08}>
                <ReelCard
                  buttonRef={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  reel={reel}
                  title={t.reels.items[i]?.title ?? ""}
                  onOpen={() => openAt(i)}
                />
              </Reveal>
            </div>
          ))}
        </div>

        {reels.length > 1 && (
          <div className="mt-5 flex justify-center gap-2 sm:hidden" aria-hidden="true">
            {reels.map((reel, i) => (
              <span
                key={reel.video}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-accent" : "w-1.5 bg-card/25"}`}
              />
            ))}
          </div>
        )}
      </div>

      {open !== null && <ReelViewer start={open} onClose={close} />}
    </section>
  );
}

/* Card: poster with a play button; on hover-capable screens it previews muted. */
const ReelCard = ({
  buttonRef,
  reel,
  title,
  onOpen,
}: {
  buttonRef: (el: HTMLButtonElement | null) => void;
  reel: Reel;
  title: string;
  onOpen: () => void;
}) => {
  const { t } = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const preview = (on: boolean) => {
    const v = video.current;
    if (!v || !canHover()) return;
    if (on) {
      v.play().catch(() => {});
    } else {
      v.pause();
      v.currentTime = 0;
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onOpen}
      onMouseEnter={() => preview(true)}
      onMouseLeave={() => preview(false)}
      aria-label={`${t.reels.play}: ${title}`}
      className="group relative block aspect-[9/16] w-full overflow-hidden rounded-3xl border border-card/10 bg-card/5 text-start shadow-lg outline-none transition-transform duration-300 focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.98]"
    >
      <video
        ref={video}
        src={reel.video}
        poster={reel.poster}
        preload="none"
        muted
        playsInline
        loop
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none h-full w-full object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-300 group-hover:bg-transparent">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-black shadow-xl transition-all duration-300 group-hover:scale-90 group-hover:opacity-0">
          <FiPlay className="ms-1 h-6 w-6" />
        </span>
      </span>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-14">
        <span className="block text-sm font-semibold text-white">{title}</span>
      </span>
    </button>
  );
};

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
