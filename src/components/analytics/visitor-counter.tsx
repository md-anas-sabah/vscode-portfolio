import { Eye, Users } from "lucide-react";

interface VisitorCounterProps {
  totalVisitors: number;
  configured: boolean;
  hasData: boolean;
  compact?: boolean;
}

/**
 * Public aggregate counter. Shows an honest "not connected yet" state when
 * Supabase isn't configured; never fabricates numbers.
 */
export function VisitorCounter({
  totalVisitors,
  configured,
  hasData,
  compact = false,
}: VisitorCounterProps) {
  const base =
    "inline-flex items-center gap-1.5 rounded-full border border-border bg-surface/80 px-2.5 py-1 text-[11px] text-muted-foreground";

  if (!configured) {
    if (compact) return null;
    return (
      <span className={base} title="Connect Supabase to enable the visitor counter">
        <Users className="size-3" />
        Visitor counter — not connected yet
      </span>
    );
  }

  return (
    <span
      className={base}
      title="Unique visitors to this portfolio (first-party, cookie-based, no fingerprinting)"
    >
      {hasData ? (
        <>
          <Users className="size-3 text-accent" />
          <span className="font-mono font-medium tabular-nums text-foreground">
            {totalVisitors.toLocaleString("en-US")}
          </span>
          {!compact && <span>unique visitor{totalVisitors === 1 ? "" : "s"} so far</span>}
        </>
      ) : (
        <>
          <Eye className="size-3" />
          <span>Waiting for the first visits</span>
        </>
      )}
    </span>
  );
}
