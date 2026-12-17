"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Eye,
  RefreshCw,
  Users,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import type { AnalyticsSummary } from "@/types/analytics";
import { cn } from "@/lib/utils";

interface WebsiteInsightsProps {
  initialSummary: AnalyticsSummary;
}

function ChangeBadge({ value, label }: { value: number | null; label: string }) {
  if (value === null) {
    return (
      <span className="text-[10.5px] text-muted-foreground">
        {label}: no prior data
      </span>
    );
  }
  const positive = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[10.5px] font-medium",
        positive ? "text-success" : "text-danger",
      )}
    >
      {positive ? (
        <ArrowUpRight className="size-3" />
      ) : (
        <ArrowDownRight className="size-3" />
      )}
      {positive ? "+" : ""}
      {value}% {label}
    </span>
  );
}

interface ChartRow {
  label: string;
  views: number;
  visitors: number;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { dataKey?: string | number; value?: number; color?: string }[];
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-surface px-2.5 py-2 text-[11px] shadow-lg">
      <p className="mb-1 font-mono text-[10px] text-muted-foreground">{label}</p>
      {payload.map((item) => (
        <p key={String(item.dataKey)} className="flex items-center gap-1.5 text-foreground">
          <span
            className="size-1.5 rounded-full"
            style={{ background: item.color }}
            aria-hidden
          />
          {item.dataKey === "views" ? "Page views" : "Visitors"}:
          <span className="font-mono font-medium tabular-nums">{item.value ?? 0}</span>
        </p>
      ))}
    </div>
  );
}

/**
 * Public, aggregate-only website insights.
 * Fetches /api/analytics/summary and revalidates every 60 seconds while the
 * tab is visible. Never shows individual visitor data.
 */
export function WebsiteInsights({ initialSummary }: WebsiteInsightsProps) {
  const [summary, setSummary] = useState<AnalyticsSummary>(initialSummary);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/analytics/summary", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as AnalyticsSummary;
        if (data && Array.isArray(data.days)) setSummary(data);
      }
    } catch {
      // Keep the last known values.
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!summary.configured) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60_000);
    return () => window.clearInterval(interval);
  }, [refresh, summary.configured]);

  if (!summary.configured) {
    return (
      <section aria-labelledby="insights-heading">
        <SectionHeading
          index="09"
          eyebrow="transparency"
          title="Website insights"
          description="Aggregate, first-party traffic numbers — no third-party trackers, no fingerprinting."
        />
        <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-4.5">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-surface-muted text-muted-foreground">
              <BarChart3 className="size-4" />
            </span>
            <div>
              <p className="text-[13.5px] font-medium text-foreground">
                Analytics isn&apos;t connected yet.
              </p>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted-foreground">
                Once Supabase is configured, this panel reports aggregate views and unique
                visitors for the last 7 days. Nothing is simulated in the meantime.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const rows: ChartRow[] = summary.days.map((day) => ({
    label: day.label,
    views: day.views,
    visitors: day.visitors,
  }));

  return (
    <section aria-labelledby="insights-heading">
      <SectionHeading
        index="09"
        eyebrow="transparency"
        title="Website insights"
        description="Aggregate, first-party traffic numbers — no third-party trackers, no fingerprinting."
        action={
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-accent/45 hover:text-accent disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Refresh website insights"
          >
            <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} />
            Refresh
          </button>
        }
      />

      <div className="glass-panel overflow-hidden">
        {/* AI-inspired subtle gradient background */}
        <div
          className="absolute inset-0 pointer-events-none overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 80% 50% at 20% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 50%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(100, 116, 139, 0.05) 0%, transparent 50%)",
          }}
        />

        <dl className="grid grid-cols-2 divide-x divide-border border-b border-border sm:grid-cols-4">
          <div className="p-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <Eye className="size-3" /> Views · 7d
            </dt>
            <dd className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-foreground">
              {summary.current.views.toLocaleString("en-US")}
            </dd>
            <dd className="mt-1">
              <ChangeBadge value={summary.change.views} label="vs prev." />
            </dd>
          </div>
          <div className="p-3.5">
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <Users className="size-3" /> Visitors · 7d
            </dt>
            <dd className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-foreground">
              {summary.current.visitors.toLocaleString("en-US")}
            </dd>
            <dd className="mt-1">
              <ChangeBadge value={summary.change.visitors} label="vs prev." />
            </dd>
          </div>
          <div className="p-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Previous · 7d
            </dt>
            <dd className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-muted-foreground">
              {summary.previous.views.toLocaleString("en-US")}
            </dd>
            <dd className="mt-1 text-[10.5px] text-muted-foreground">page views</dd>
          </div>
          <div className="p-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              All-time visitors
            </dt>
            <dd className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-foreground">
              {summary.totalVisitors.toLocaleString("en-US")}
            </dd>
            <dd className="mt-1 text-[10.5px] text-muted-foreground">unique, first-party</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 glass- h-[280px] w-full px-1.5 pb-2 pt-4 sm:h-[350px] sm:mt-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 12, right: 14, left: 0, bottom: 20 }}>
            <defs>
              <linearGradient id="views-fill" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.15} />
              </linearGradient>
              <linearGradient id="visitors-fill" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#94a3b8" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#64748b" stopOpacity={0.08} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            {/* Chart grid removed for cleaner look against background */}
            <XAxis
              dataKey="label"
              type="category"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
              interval="preserveStartEnd"
              minTickGap={8}
              domain={[-1, 1]}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              domain={[-1, 1]}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "var(--primary)" }}
              item={{ stroke: "var(--primary)" }}
              wrapperStyle={{ opacity: 0.9 }}
            />
            <Area
              type="monotone"
              dataKey="visitors"
              stroke="#94a3b8"
              strokeWidth={1.5}
              fill="url(#visitors-fill)"
              dot={false}
              activeDot={{ r: 4, fill: "#94a3b8" }}
              isAnimationActive={false}
              filter="url(#glow)"
            />
            <Area
              type="monotone"
              dataKey="views"
              stroke="#3b82f6"
              strokeWidth={2.5}
              fill="url(#views-fill)"
              dot={false}
              activeDot={{ r: 5, fill: "#3b82f6" }}
              isAnimationActive={false}
              filter="url(#glow)"
            />
          </AreaChart>

          {/* Chart legend */}
          <div className="absolute -top-2 right-1/2 flex gap-2 transform -translate-x-1/2">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="size-2.5 rounded-full bg-[var(--primary)]" />
              <span>Views</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span className="size-2.5 rounded-full bg-[var(--accent)]" />
              <span>Visitors</span>
            </div>
          </div>
        </ResponsiveContainer>
      </div>

    </section>
  );
}