"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Compass, Sparkles } from "lucide-react";
import { offTheClock } from "@/data/education";

/**
 * "Off the clock" interaction — hovering/focusing a hobby word reveals an
 * associated photo. Ships with an honest empty state until hobbies and
 * personal photos are supplied in src/data/education.ts.
 */
export function OffTheClock() {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = offTheClock.find((item) => item.id === activeId) ?? null;

  if (offTheClock.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center px-6 py-8 text-center">
        <span className="grid size-10 place-items-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
          <Compass className="size-4.5" />
        </span>
        <h3 className="mt-3 text-sm font-semibold tracking-tight text-foreground">
          Off-the-clock stories aren&apos;t here yet.
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
          Hobbies, photos and everything outside the editor haven&apos;t been shared for this
          page yet, so nothing is made up to fill the space. Check back later — or ask me
          about it over email.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1.1fr]">
      <ul className="flex flex-wrap content-start gap-2">
        {offTheClock.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onMouseEnter={() => setActiveId(item.id)}
              onMouseLeave={() => setActiveId(null)}
              onFocus={() => setActiveId(item.id)}
              onBlur={() => setActiveId(null)}
              onClick={() => setActiveId(item.id)}
              aria-pressed={activeId === item.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[12.5px] font-medium text-foreground transition-colors hover:border-accent/45 hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent/50 aria-pressed:bg-accent-soft aria-pressed:text-accent"
            >
              <Sparkles className="size-3" />
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted">
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key={active.id}
              initial={reduceMotion ? false : { opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              <Image
                src={active.image}
                alt={active.alt}
                fill
                sizes="(max-width: 640px) 100vw, 360px"
                className="object-cover"
              />
              {active.caption && (
                <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2.5 pt-8 text-[11.5px] text-white">
                  {active.caption}
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={false}
              animate={{ opacity: 1 }}
              className="grid size-full place-items-center text-center"
            >
              <p className="max-w-[220px] font-mono text-[11px] leading-relaxed text-muted-foreground">
                Hover or focus a word to see the story behind it.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
