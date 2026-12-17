"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SectionHeading } from "@/components/shared/section-heading";
import { technologies, techCategories } from "@/data/technologies";
import { getTechGlyph } from "@/data/tech-icons";
import { cn } from "@/lib/utils";

/**
 * Grouped technology arsenal. Each tab filters by category and shows
 * labelled icon tiles; Simple Icons glyphs or an original monogram tile.
 */
export function TechStackSection() {
  const [active, setActive] = useState<string>("all");
  const reduceMotion = useReducedMotion();

  const visibleCategories =
    active === "all"
      ? techCategories
      : techCategories.filter((category) => category.id === active);

  return (
    <section aria-labelledby="tech-stack-heading">
      <SectionHeading
        index="05"
        eyebrow="toolbox"
        title="Tech stack"
        description="The languages, frameworks and tools I reach for when building products."
      />

      <div
        role="tablist"
        aria-label="Filter technologies by category"
        className="mb-4 flex flex-wrap gap-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={active === "all"}
          onClick={() => setActive("all")}
          className={cn(
            "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            active === "all"
              ? "border-accent/40 bg-accent-soft text-accent"
              : "border-border bg-surface text-muted-foreground hover:text-foreground",
          )}
        >
          All
        </button>
        {techCategories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={active === category.id}
            onClick={() => setActive(category.id)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active === category.id
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="surface-card divide-y divide-border overflow-hidden">
        {visibleCategories.map((category) => (
          <div key={category.id} className="p-3.5 sm:p-4">
            <p className="eyebrow mb-2.5">{category.label}</p>
            <ul className="flex flex-wrap gap-1.5">
              {category.items.map((slug) => {
                const tech = technologies[slug];
                if (!tech) return null;
                const glyph = getTechGlyph(slug);
                return (
                  <motion.li
                    key={slug}
                    layout={!reduceMotion}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.16 }}
                  >
                    <a
                      href={tech.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${tech.name} — documentation`}
                      className="group inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/45 hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="grid size-4 place-items-center text-foreground/70 transition-colors group-hover:text-accent">
                        {glyph ? (
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            className="size-3.5 fill-current"
                          >
                            <path d={glyph.path} />
                          </svg>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="font-mono text-[8.5px] font-semibold leading-none"
                          >
                            {tech.monogram ?? tech.name.slice(0, 2)}
                          </span>
                        )}
                      </span>
                      {tech.name}
                    </a>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
