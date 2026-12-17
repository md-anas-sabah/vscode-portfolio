"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { siteConfig } from "@/config/site";

const TIMEZONE = siteConfig.location.timezone; // Asia/Kolkata
const IST_OFFSET_MINUTES = 330;

function formatTime12(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

function formatVisitorsTime(date: Date, timezone: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "";
  }
}

/**
 * Compact location + clock line tucked under the banner on the right:
 * "📍 11:40:38 PM · same time". Everything sits on one centered row;
 * clicking opens the full location/timezone details.
 */
export function HeroClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const visitorTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "your local timezone";
    } catch {
      return "your local timezone";
    }
  }, []);

  const diffLabel = useMemo(() => {
    if (!now) return "same time";
    const visitorOffset = -now.getTimezoneOffset();
    const diff = IST_OFFSET_MINUTES - visitorOffset;
    if (diff === 0) return "same time";
    const abs = Math.abs(diff);
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    const span = `${hours ? `${hours}h` : ""}${minutes ? ` ${minutes}m` : ""}`.trim();
    return diff > 0 ? `${span} ahead` : `${span} behind`;
  }, [now]);

  const timeString = now ? formatTime12(now) : "--:--:-- --";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Show location and time details for Patna, Bihar, India"
          className="group inline-flex items-center gap-1.5 rounded-md text-[12px] leading-none text-foreground/80 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MapPin className="size-3.5 shrink-0 text-foreground/70" aria-hidden />
          <span className="whitespace-nowrap tabular-nums">{timeString}</span>
          <span className="text-muted-foreground/70" aria-hidden>
            ·
          </span>
          <span className="whitespace-nowrap border-b border-foreground/30 pb-px text-foreground/80 transition-colors group-hover:border-foreground/60">
            {diffLabel}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-3.5" sideOffset={8}>
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
            <MapPin className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-foreground">
              {siteConfig.location.label}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
              Based in {siteConfig.location.city}, {siteConfig.location.region}, India.
              Working with teams remotely across time zones.
            </p>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 border-t border-border pt-3 text-[11.5px]">
          <dt className="text-muted-foreground">Timezone</dt>
          <dd className="text-right font-mono text-foreground">
            {TIMEZONE} · UTC+05:30
          </dd>
          <dt className="text-muted-foreground">Your timezone</dt>
          <dd className="truncate text-right font-mono text-foreground" title={visitorTimezone}>
            {visitorTimezone}
          </dd>
          <dt className="text-muted-foreground">Your local time</dt>
          <dd className="text-right font-mono text-foreground">
            {now ? formatVisitorsTime(now, visitorTimezone) : "--:--"}
          </dd>
        </dl>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
