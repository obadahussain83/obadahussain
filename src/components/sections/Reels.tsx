"use client";

import { useEffect, useRef, useState } from "react";
import { FiPlay, FiVolume2, FiVolumeX } from "react-icons/fi";
import { reels, type Reel } from "@/data/reels";
import Reveal from "@/components/ui/Reveal";
import { useApp } from "@/context/AppProviders";

export default function Reels() {
  const { t } = useApp();

  return (
    <section id="reels" className="relative overflow-hidden py-24 sm:py-32">
      <div className="container-px">
        <Reveal className="mb-10 max-w-2xl text-start sm:mb-12">
          <span className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent-glow">
            {t.reels.eyebrow}
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl md:text-5xl">
            {t.reels.title}
          </h2>
          <p className="mt-5 text-base leading-[1.7] text-muted sm:text-lg">
            {t.reels.description}
          </p>
        </Reveal>

        {/* Swipeable row on phones; centred rows from tablet up, so any count lays out evenly */}
        <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-6 sm:overflow-visible sm:px-0">
          {reels.map((reel, i) => (
            <Reveal key={reel.video} delay={i * 0.08} className="w-[70%] shrink-0 snap-center sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]">
              <ReelCard reel={reel} title={t.reels.items[i]?.title ?? ""} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReelCard({ reel, title }: { reel: Reel; title: string }) {
  const { t } = useApp();
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Pause when scrolled out of view so only visible reels use bandwidth/CPU.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !video.paused) video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      // Only one reel plays at a time.
      document.querySelectorAll<HTMLVideoElement>("#reels video").forEach((v) => {
        if (v !== video) v.pause();
      });
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <div className="group relative aspect-[9/16] overflow-hidden rounded-3xl border border-card/10 bg-card/5 shadow-lg">
      <video
        ref={ref}
        src={reel.video}
        poster={reel.poster}
        preload="none"
        playsInline
        loop
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        aria-label={title}
        className="h-full w-full cursor-pointer object-cover"
      />

      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label={`${t.reels.play}: ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors duration-300 group-hover:bg-black/10"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-black shadow-xl transition-transform duration-300 group-hover:scale-110">
            <FiPlay className="ms-1 h-6 w-6" />
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? t.reels.unmute : t.reels.mute}
        className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/70"
      >
        {muted ? <FiVolumeX className="h-4 w-4" /> : <FiVolume2 className="h-4 w-4" />}
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
        <p className="text-sm font-semibold text-white">{title}</p>
      </div>
    </div>
  );
}
