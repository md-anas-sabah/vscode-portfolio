"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { usePreferences } from "@/components/layout/preferences-provider";
import { useUI } from "@/components/layout/ui-provider";

const SIGN_OFFS = [
  "Thanks for stopping by.",
  "Let's build something meaningful.",
  "Namaste from Patna.",
  "Open to good problems.",
];

export function FooterSignOff() {
  const [index, setIndex] = useState(0);
  const { playSound, haptic } = usePreferences();
  const { setCommandOpen } = useUI();

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
      <button
        type="button"
        onClick={() => {
          setIndex((i) => (i + 1) % SIGN_OFFS.length);
          playSound("toggle");
          haptic(8);
        }}
        className="inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title="Click for another sign-off"
      >
        <Sparkles className="size-3 text-accent" />
        {SIGN_OFFS[index]}
      </button>
      <span className="text-border-strong" aria-hidden>
        /
      </span>
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        className="rounded-md px-1 py-0.5 font-mono text-[11px] text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        press ⌘K
      </button>
    </span>
  );
}
