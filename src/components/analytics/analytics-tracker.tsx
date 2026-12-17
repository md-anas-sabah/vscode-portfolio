"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

let lastSent = { path: "", at: 0 };

/**
 * First-party, privacy-conscious page-view tracker.
 * Uses a random visitor id cookie set by the server (no fingerprinting),
 * never runs inside /admin, and respects the opt-out / DNT signals.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    if (pathname.startsWith("/admin")) return;
    if (typeof navigator !== "undefined") {
      const dnt =
        navigator.doNotTrack === "1" ||
        (window as unknown as { doNotTrack?: string }).doNotTrack === "1";
      if (dnt) return;
    }
    if (document.cookie.split("; ").some((c) => c.startsWith("anas_skip_track=1"))) return;

    const now = Date.now();
    if (lastSent.path === pathname && now - lastSent.at < 1500) return;
    lastSent = { path: pathname, at: now };

    let referrerHost = "";
    try {
      if (document.referrer) {
        referrerHost = new URL(document.referrer).hostname;
        if (referrerHost === window.location.hostname) referrerHost = "";
      }
    } catch {
      referrerHost = "";
    }

    const body = JSON.stringify({ path: pathname, referrerHost });
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // Analytics failures must never affect the visitor experience.
    });
  }, [pathname]);

  return null;
}
