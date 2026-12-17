"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import { banners, bannerRotationMs } from "@/data/banners";
import { cn } from "@/lib/utils";

/**
 * Single cover banner. Shows `terminal-workspace.jpg` as a static cover.
 * The play/pause control has been removed — the banner always displays.
 * Respects reduced motion by skipping any animation when preferred.
 */
export function RotatingBanner() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  // Only one banner — no interval needed, but keep the setter for
  // consistency if the banner list is later extended.
  useEffect(() => {
    // Single banner — no rotation needed.
    return undefined;
  }, [banners.length]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Cover banner"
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

        {/* Play / play button removed — banner is always visible. */}
      </div>
    </section>
  );
}
