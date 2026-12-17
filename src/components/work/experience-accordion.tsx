"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { TechIconList } from "@/components/shared/tech-icon";
import { Button } from "@/components/ui/button";
import type { Experience } from "@/types";
import { cn } from "@/lib/utils";

export function CompanyMark({
  mark,
  logo,
  company,
  size = "md",
}: {
  mark: string;
  logo?: string;
  company: string;
  size?: "md" | "lg";
}) {
  const dimensions =
    size === "lg"
      ? "size-12 rounded-[11px] text-[17px]"
      : "size-9 rounded-lg text-[13px]";
  if (logo) {
    return (
      <span
        className={cn(
          "relative shrink-0 overflow-hidden border border-border/70 bg-white",
          dimensions,
        )}
      >
        <Image src={logo} alt={`${company} logo`} fill sizes="48px" className="object-contain p-1.5" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center border border-border/70 bg-surface font-mono font-semibold text-accent",
        dimensions,
      )}
    >
      {mark}
    </span>
  );
}

interface ExperienceAccordionProps {
  experiences: Experience[];
  defaultOpenSlugs?: string[];
  showAllLink?: boolean;
}

/**
 * Borderless, grid-based work-history list mirroring the reference:
 * logo tile · company + status pill + role · dates/location + chevron.
 * Expanded panels show "What I've done" bullets, "Technologies & Tools"
 * tiles and a details link — no card borders or dividers.
 */
export function ExperienceAccordion({
  experiences,
  defaultOpenSlugs,
  showAllLink = false,
}: ExperienceAccordionProps) {
  const initial = defaultOpenSlugs ?? (experiences[0] ? [experiences[0].slug] : []);
  const [open, setOpen] = useState<Set<string>>(() => new Set(initial));
  const reduceMotion = useReducedMotion();

  const toggle = (slug: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div>
      <div className="divide-y-0 space-y-2">
        {experiences.map((exp) => {
          const isOpen = open.has(exp.slug);
          const panelId = `experience-panel-${exp.slug}`;
          const buttonId = `experience-button-${exp.slug}`;
          const done =
            exp.responsibilities.length > 0
              ? exp.responsibilities
              : exp.achievements;

          return (
            <article key={exp.slug}>
              <div className="flex items-start gap-4">
                <CompanyMark
                  mark={exp.mark}
                  logo={exp.logo}
                  company={exp.company}
                  size="lg"
                />

                <div className="min-w-0 flex-1">
                  <h3 className="text-inherit">
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(exp.slug)}
                      className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <span className="text-[17px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                            {exp.company}
                          </span>
                          {exp.current && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f7ec] px-2.5 py-1 text-[11px] font-semibold leading-none text-[#1a7f37] dark:bg-[#123c22] dark:text-[#7ee2a0]">
                              <span
                                className="size-1.5 rounded-full bg-[#40c463]"
                                aria-hidden
                              />
                              Working
                            </span>
                          )}
                          {exp.employmentType && (
                            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                              {exp.employmentType}
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-[15px] leading-snug text-foreground/70">
                          {exp.role}
                        </span>
                      </span>

                      <span className="flex items-start gap-2">
                        <span className="text-right">
                          <span className="block text-[13.5px] leading-snug text-foreground/70">
                            {exp.display}
                          </span>
                          <span className="mt-0.5 block text-[13.5px] leading-snug text-foreground/70">
                            {exp.location}
                          </span>
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 size-4 shrink-0 text-foreground/55 transition-transform duration-200",
                            isOpen && "rotate-180",
                          )}
                        />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-4 pt-4">
                          <p className="text-[13.5px] font-semibold tracking-tight text-foreground">
                            What I&apos;ve done
                          </p>
                          <ul className="mt-3 space-y-2.5">
                            {done.map((item) => (
                              <li
                                key={item}
                                className="relative pl-4 text-[14.5px] leading-[1.65] text-foreground/75"
                              >
                                <span
                                  className="absolute left-0.5 top-[0.62em] size-[5px] bg-foreground/40"
                                  aria-hidden
                                />
                                {item}
                              </li>
                            ))}
                          </ul>

                          {exp.tech.length > 0 && (
                            <div className="mt-6">
                              <p className="text-[13.5px] font-semibold tracking-tight text-foreground">
                                Technologies &amp; Tools
                              </p>
                              <TechIconList
                                slugs={exp.tech}
                                size="md"
                                className="mt-2.5 gap-2"
                                brand
                              />
                            </div>
                          )}

                          <Link
                            href={`/work/${exp.slug}`}
                            className="mt-5 inline-flex w-fit items-center rounded-md text-[12.5px] text-foreground/60 transition-colors hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            View experience details
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {showAllLink && (
        <div className="mt-6 flex justify-center">
          <Button asChild variant="outline" size="sm" className="rounded-full px-4">
            <Link href="/work">Show all work experiences</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
