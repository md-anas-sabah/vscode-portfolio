"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Package, PenLine, Trophy } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { achievements } from "@/data/achievements";
import type { Achievement } from "@/types";

const ICONS: Record<Achievement["icon"], React.ReactNode> = {
  trophy: <Trophy />,
  package: <Package />,
  pen: <PenLine />,
};

function AchievementCard({ item, index }: { item: Achievement; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px 0px -40px 0px" });
  const reduce = useReducedMotion();
  const linked = Boolean(item.href);
  const revealed = inView || Boolean(reduce);

  return (
    <motion.li
      ref={ref}
      className="flex"
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{ duration: 0.55, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -2 }}
    >
      {linked ? (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.title} — ${item.linkLabel ?? "open link"}`}
          className="surface-card group flex w-full flex-col p-3.5 outline-none transition-[border-color,background-color] duration-300 hover:border-accent/35 hover:bg-accent/[0.025] focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex items-center justify-between">
            <span className="grid size-8 place-items-center rounded-lg border border-accent/25 bg-accent-soft text-accent transition-colors duration-300 [&_svg]:size-4 group-hover:bg-accent group-hover:text-accent-foreground">
              {ICONS[item.icon]}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <h3 className="mt-3 text-[13px] font-semibold leading-snug tracking-tight text-foreground">
            {item.title}
          </h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            {item.detail}
          </p>

          {item.command && (
            <code
              className="mt-3 mb-3 block rounded-lg border border-border bg-surface-muted/70 px-2.5 py-1.5 font-mono text-[10px] leading-[1.55] text-foreground/80"
              title={`${item.command} ${item.packageName ?? ""}`.trim()}
            >
              <span className="block">
                <span className="select-none text-muted-foreground/70">$ </span>
                <span className="text-muted-foreground/85">{item.command}</span>
              </span>
              {item.packageName && (
                <span className="block break-words text-foreground/80">{item.packageName}</span>
              )}
            </code>
          )}

          <motion.span
            className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-2.5 text-[11.5px] font-medium text-foreground"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="relative">
              {item.linkLabel ?? "Open link"}
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100"
              />
            </span>
            <ArrowUpRight className="size-3.5 text-muted-foreground transition-[transform,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </motion.span>
        </a>
      ) : (
        <div className="surface-card flex w-full flex-col p-3.5">
          <div className="flex items-center justify-between">
            <span className="grid size-8 place-items-center rounded-lg border border-accent/25 bg-accent-soft text-accent [&_svg]:size-4">
              {ICONS[item.icon]}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <h3 className="mt-3 text-[13px] font-semibold leading-snug tracking-tight text-foreground">
            {item.title}
          </h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
            {item.detail}
          </p>
        </div>
      )}
    </motion.li>
  );
}

export function AchievementsSection() {
  if (achievements.length === 0) return null;

  return (
    <section aria-labelledby="achievements-heading">
      <SectionHeading
        index="04"
        eyebrow="milestones"
        title="Achievements"
        description="Awards, open-source work and writing I'm proud of."
      />

      <ul className="grid gap-3 sm:grid-cols-3">
        {achievements.map((item, index) => (
          <AchievementCard key={item.title} item={item} index={index} />
        ))}
      </ul>
    </section>
  );
}
