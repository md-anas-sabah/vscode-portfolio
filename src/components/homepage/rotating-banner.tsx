"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { banners, bannerRotationMs } from "@/data/banners";
import { cn } from "@/lib/utils";

/**
 * Wide cover banner with automatic crossfade rotation and a single
 * play/pause control in the bottom-right corner. Respects reduced motion.
 */
export function RotatingBanner() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const autoRotate = playing && !reduceMotion;

  useEffect(() => {
    if (!autoRotate) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, bannerRotationMs);
    return () => window.clearInterval(timer);
  }, [autoRotate]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Cover banners"
      className="relative isolate overflow-hidden rounded-[18px] border border-border bg-surface-muted shadow-[0_1px_2px_rgba(16,24,24,0.05)] sm:rounded-[20px]"
    >
      <div className="relative aspect-[16/7] w-full sm:aspect-[4.5/1]">
        {banners.map((banner, i) => (
          <div
            key={banner.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${banners.length}: ${banner.caption}`}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 transition-opacity will-change-[opacity]",
              reduceMotion ? "duration-0" : "duration-[1100ms] ease-out",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={banner.src}
              alt={banner.alt}
              fill
              priority={i === 0}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="(max-width: 800px) 100vw, 760px"
              className="object-cover"
            />
          </div>
        ))}

        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"
        />

        {/* Pause / play */}
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={autoRotate ? "Pause banner rotation" : "Play banner rotation"}
          aria-pressed={!autoRotate}
          className="absolute bottom-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-[2px] transition-colors hover:bg-black/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {autoRotate ? (
            <Pause className="size-3.5 fill-current" />
          ) : (
            <Play className="size-3.5 translate-x-px fill-current" />
          )}
        </button>
      </div>
    </section>
  );
}
