"use client";

import { ThemeProvider, useTheme } from "next-themes";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import type { ReactNode } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PreferencesProvider } from "@/components/layout/preferences-provider";
import { UIProvider } from "@/components/layout/ui-provider";
import { CommandPalette } from "@/components/command-palette/command-palette";
import { TerminalModal } from "@/components/terminal/terminal-modal";
import { MittuPet } from "@/components/pet/mittu-pet";
import { BackToTop } from "@/components/shared/back-to-top";
import { AnalyticsTracker } from "@/components/analytics/analytics-tracker";

function ThemedToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        style: {
          background: "var(--surface)",
          color: "var(--foreground)",
          border: "1px solid var(--border)",
          fontSize: "13px",
          borderRadius: "0.75rem",
          boxShadow: "var(--shadow-soft)",
        },
      }}
    />
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <PreferencesProvider>
          <UIProvider>
            <TooltipProvider delayDuration={140} skipDelayDuration={300}>
              {children}
              <CommandPalette />
              <TerminalModal />
              <MittuPet />
              <BackToTop />
              <AnalyticsTracker />
              <ThemedToaster />
            </TooltipProvider>
          </UIProvider>
        </PreferencesProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
