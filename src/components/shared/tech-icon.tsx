"use client";

import Image from "next/image";
import { PlaywrightLogo } from "@/components/shared/brand-icons";
import { getTechGlyph } from "@/data/tech-icons";
import { technologies } from "@/data/technologies";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface TechIconProps {
  slug: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Render the glyph in the brand colour on a white tile. */
  brand?: boolean;
}

const SIZES = {
  sm: "size-7 rounded-md [&_svg]:size-3.5",
  md: "size-8 rounded-lg [&_svg]:size-4",
  lg: "size-9 rounded-lg [&_svg]:size-[18px]",
} as const;

/**
 * Reusable tech logo with tooltip; links to the official docs/homepage.
 * Simple Icons glyphs are used where an official mark exists, otherwise an
 * original monogram tile is shown.
 */
export function TechIcon({ slug, size = "md", className, brand = false }: TechIconProps) {
  const tech = technologies[slug];
  if (!tech) return null;
  const glyph = getTechGlyph(slug);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <a
          href={tech.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${tech.name} — open documentation`}
          className={cn(
            "group inline-flex shrink-0 items-center justify-center border border-border text-muted-foreground outline-none transition-all duration-150 hover:-translate-y-0.5 hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring",
            brand ? "bg-white hover:bg-white dark:bg-white" : "bg-surface hover:border-accent/50 hover:bg-accent-soft hover:text-accent",
            SIZES[size],
            className,
          )}
        >
          {slug === "playwright" ? (
            <PlaywrightLogo className="size-5 shrink-0" />
          ) : slug === "fabricjs" ? (
            <Image
              src="/images/tech/fabricjs.svg"
              alt=""
              width={24}
              height={18}
              className="h-[18px] w-auto shrink-0"
            />
          ) : glyph ? (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="fill-current"
              style={brand ? { fill: glyph.hex } : undefined}
            >
              <path d={glyph.path} />
            </svg>
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                "select-none font-mono font-semibold leading-none",
                (tech.monogram ?? tech.name).length > 2 ? "text-[8.5px] tracking-tight" : "text-[11px]",
              )}
            >
              {tech.monogram ?? tech.name.slice(0, 2)}
            </span>
          )}
        </a>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6}>
        <span className="flex items-center gap-1.5">
          {tech.name}
          <span className="text-[10px] font-normal text-muted-foreground">docs ↗</span>
        </span>
      </TooltipContent>
    </Tooltip>
  );
}

export function TechIconList({
  slugs,
  size = "sm",
  className,
  brand = false,
}: {
  slugs: string[];
  size?: "sm" | "md" | "lg";
  className?: string;
  brand?: boolean;
}) {
  const valid = slugs.filter((slug) => Boolean(technologies[slug]));
  if (valid.length === 0) return null;

  return (
    <ul className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {valid.map((slug) => (
        <li key={slug}>
          <TechIcon slug={slug} size={size} brand={brand} />
        </li>
      ))}
    </ul>
  );
}
