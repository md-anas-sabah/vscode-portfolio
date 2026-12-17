"use client";

import { useCallback } from "react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> };
};

/**
 * Applies a theme change inside the View Transitions API when supported,
 * falling back to an instant change for reduced-motion users/browsers.
 */
export function useThemeTransition() {
  const { setTheme } = useTheme();

  return useCallback(
    (next: "light" | "dark" | "system") => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const doc = document as ViewTransitionDocument;

      if (!doc.startViewTransition || reduce) {
        setTheme(next);
        return;
      }

      try {
        doc.startViewTransition(() => {
          flushSync(() => setTheme(next));
        });
      } catch {
        setTheme(next);
      }
    },
    [setTheme],
  );
}
