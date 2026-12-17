"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import type { BlogHeading } from "@/types";
import { cn } from "@/lib/utils";

interface TableOfContentsProps {
  headings: BlogHeading[];
}

/** Tracks which heading is currently in view. */
function useActiveHeading(headings: BlogHeading[]) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const onScroll = () => {
      const offset = 112; // sticky header clearance
      let current = elements[0]!.id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= offset) current = el.id;
        else break;
      }
      // If scrolled to the very bottom, highlight the last heading.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = elements[elements.length - 1]!.id;
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return activeId;
}

function TocList({
  headings,
  activeId,
  onNavigate,
}: {
  headings: BlogHeading[];
  activeId: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-0.5 border-l border-border">
      {headings.map((heading) => {
        const active = heading.id === activeId;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={onNavigate}
              aria-current={active ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1.5 pr-1 text-[12px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                heading.level === 2 ? "pl-3" : "pl-6",
                active
                  ? "border-accent font-medium text-accent"
                  : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground",
              )}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Sticky desktop table of contents + collapsible mobile version. */
export function TableOfContents({
  headings,
  variant = "desktop",
}: TableOfContentsProps & { variant?: "desktop" | "mobile" }) {
  const activeId = useActiveHeading(headings);

  if (headings.length === 0) return null;

  if (variant === "mobile") {
    return (
      <details className="surface-card group mb-5 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-medium text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <ListTree className="size-3.5 text-accent" />
            On this page
            <span className="font-mono text-[10px] font-normal text-muted-foreground">
              ({headings.length})
            </span>
          </span>
          <span
            className="text-muted-foreground transition-transform duration-200 group-open:rotate-180"
            aria-hidden
          >
            ▾
          </span>
        </summary>
        <div className="border-t border-border px-3.5 py-2.5">
          <TocList headings={headings} activeId={activeId} />
        </div>
      </details>
    );
  }

  return (
      <nav aria-label="Table of contents" className="sticky top-20 hidden lg:block">
        <p className="mb-2.5 flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
          <ListTree className="size-3 text-accent" />
          On this page
        </p>
        <div className="max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">
          <TocList headings={headings} activeId={activeId} />
        </div>
      </nav>
  );
}
