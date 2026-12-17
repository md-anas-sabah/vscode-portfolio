"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SUFFIX = "abah";

/**
 * Custom "Anas Sabah" wordmark with a typewriter loop on "abah"
 * while keeping "Anas S" anchored.
 */
export function Wordmark({ className }: { className?: string }) {
  const [count, setCount] = useState(SUFFIX.length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let delay = deleting ? 110 : 140;

    if (!deleting && count === SUFFIX.length) {
      delay = 2200;
    } else if (deleting && count === 0) {
      delay = 700;
    }

    const timer = setTimeout(() => {
      if (!deleting && count === SUFFIX.length) {
        setDeleting(true);
      } else if (deleting && count === 0) {
        setDeleting(false);
      } else {
        setCount((prev) => prev + (deleting ? -1 : 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [count, deleting]);

  return (
    <Link
      href="/"
      aria-label="Md Anas Sabah — home"
      className={cn(
        "group inline-flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="inline-block min-w-[12ch] font-mono text-[15px] font-semibold tracking-tight text-foreground">
        Anas S{SUFFIX.slice(0, count)}
        <span className="text-accent transition-colors group-hover:text-accent-strong">.</span>
        <span className="ml-0.5 inline-block h-[1.05em] w-[0.5em] translate-y-[0.16em] bg-accent/80 transition-opacity duration-300 group-hover:opacity-40" />
      </span>
    </Link>
  );
}
