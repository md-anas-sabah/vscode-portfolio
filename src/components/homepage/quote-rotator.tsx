"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Quote } from "lucide-react";
import { quotes } from "@/data/quotes";

/** Rotating personal quote — cycles gently, pauses for reduced motion. */
export function QuoteRotator() {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion || quotes.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % quotes.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  if (quotes.length === 0) return null;
  const quote = quotes[index] ?? quotes[0]!;

  return (
    <section aria-label="Personal quote" className="surface-card relative overflow-hidden px-5 py-5 sm:px-6">
      <Quote className="absolute right-4 top-4 size-10 text-accent/10" aria-hidden />
      <div className="flex min-h-14 items-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.blockquote
            key={index}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[85%]"
          >
            <p className="text-[14.5px] font-medium leading-relaxed text-foreground">
              “{quote.text}”
            </p>
            {quote.attribution && (
              <footer className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                — {quote.attribution}
              </footer>
            )}
          </motion.blockquote>
        </AnimatePresence>
      </div>
      {quotes.length > 1 && (
        <div className="mt-3 flex items-center gap-1" role="tablist" aria-label="Quotes">
          {quotes.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Quote ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                i === index ? "w-4 bg-accent" : "w-1 bg-border-strong hover:bg-muted-foreground"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
