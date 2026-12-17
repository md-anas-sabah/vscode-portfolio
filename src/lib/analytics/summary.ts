import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { AnalyticsDay, AnalyticsSummary } from "@/types/analytics";

const EMPTY: AnalyticsSummary = {
  configured: false,
  days: [],
  current: { views: 0, visitors: 0 },
  previous: { views: 0, visitors: 0 },
  change: { views: null, visitors: null },
  totalVisitors: 0,
  hasData: false,
};

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function labelForKey(key: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${key}T00:00:00Z`));
}

function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}

function buildSummary(
  rawDays: Record<string, { views: number; visitors: number }>,
  windowDays: number,
  totalVisitors: number,
  today = new Date(),
): AnalyticsSummary {
  const days: AnalyticsDay[] = [];
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));

  for (let i = windowDays - 1; i >= 0; i--) {
    const d = new Date(todayUtc);
    d.setUTCDate(todayUtc.getUTCDate() - i);
    const key = dayKey(d);
    const raw = rawDays[key] ?? { views: 0, visitors: 0 };
    days.push({
      date: key,
      label: labelForKey(key),
      views: raw.views,
      visitors: raw.visitors,
    });
  }

  const current = days.reduce(
    (acc, d) => ({ views: acc.views + d.views, visitors: acc.visitors + d.visitors }),
    { views: 0, visitors: 0 },
  );

  let previousViews = 0;
  // Previous window keys
  for (let i = windowDays; i < windowDays * 2; i++) {
    const d = new Date(todayUtc);
    d.setUTCDate(todayUtc.getUTCDate() - i);
    const raw = rawDays[dayKey(d)];
    if (raw) {
      previousViews += raw.views;
      // visitor sets are merged by caller for RPC path; see below
    }
  }

  return {
    configured: true,
    days,
    current,
    previous: { views: previousViews, visitors: 0 },
    change: {
      views: percentChange(current.views, previousViews),
      visitors: null,
    },
    totalVisitors,
    hasData: current.views > 0,
  };
}

interface RpcResult {
  current?: { views?: number; visitors?: number };
  previous?: { views?: number; visitors?: number };
  totalVisitors?: number;
  days?: { date: string; views: number; visitors: number }[];
}

/**
 * Aggregated, privacy-conscious analytics summary.
 * Public callers only ever receive aggregates — never visitor rows.
 */
export async function getAnalyticsSummary(windowDays = 7): Promise<AnalyticsSummary> {
  const admin = createAdminClient();
  if (!admin) return EMPTY;

  // Preferred path: aggregate inside Postgres (no raw rows leave the DB).
  try {
    const { data, error } = await admin.rpc("portfolio_analytics_summary", {
      p_days: windowDays,
    });
    if (!error && data && typeof data === "object") {
      const result = data as RpcResult;
      const rawMap: Record<string, { views: number; visitors: number }> = {};
      for (const d of result.days ?? []) {
        rawMap[d.date] = { views: Number(d.views) || 0, visitors: Number(d.visitors) || 0 };
      }
      const base = buildSummary(rawMap, windowDays, Number(result.totalVisitors) || 0);
      const cur = {
        views: Number(result.current?.views) || 0,
        visitors: Number(result.current?.visitors) || 0,
      };
      const prev = {
        views: Number(result.previous?.views) || 0,
        visitors: Number(result.previous?.visitors) || 0,
      };
      return {
        ...base,
        current: cur,
        previous: prev,
        change: {
          views: percentChange(cur.views, prev.views),
          visitors: percentChange(cur.visitors, prev.visitors),
        },
        hasData: cur.views > 0,
      };
    }
  } catch {
    // Fall through to the JS aggregation fallback below.
  }

  // Fallback for databases where the RPC migration has not been applied yet.
  try {
    const todayUtc = new Date();
    const start = new Date(
      Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth(), todayUtc.getUTCDate()),
    );
    start.setUTCDate(start.getUTCDate() - (windowDays * 2 - 1));

    const { data: rows, error } = await admin
      .from("analytics_events")
      .select("created_at, visitor_id, event_type")
      .eq("event_type", "pageview")
      .gte("created_at", start.toISOString())
      .limit(100000);

    if (error || !rows) return { ...EMPTY, configured: true };

    const currVisitors = new Set<string>();
    const prevVisitors = new Set<string>();
    const rawMap: Record<string, { views: number; visitors: number }> = {};
    const dayVisitorSets: Record<string, Set<string>> = {};
    const currStartKey = dayKey(
      new Date(
        Date.UTC(todayUtc.getUTCFullYear(), todayUtc.getUTCMonth(), todayUtc.getUTCDate() - (windowDays - 1)),
      ),
    );
    const prevStartKey = dayKey(start);

    for (const row of rows as { created_at: string; visitor_id: string }[]) {
      const key = row.created_at.slice(0, 10);
      if (!rawMap[key]) rawMap[key] = { views: 0, visitors: 0 };
      rawMap[key].views += 1;

      if (key >= currStartKey) currVisitors.add(row.visitor_id);
      else if (key >= prevStartKey) prevVisitors.add(row.visitor_id);

      if (key >= currStartKey) {
        dayVisitorSets[key] ??= new Set();
        dayVisitorSets[key].add(row.visitor_id);
      }
    }
    for (const [key, set] of Object.entries(dayVisitorSets)) {
      rawMap[key]!.visitors = set.size;
    }

    const base = buildSummary(rawMap, windowDays, 0);
    const prevViews = Object.entries(rawMap)
      .filter(([key]) => key < currStartKey && key >= prevStartKey)
      .reduce((sum, [, v]) => sum + v.views, 0);

    // Total unique visitors (aggregate only).
    const { data: allRows } = await admin
      .from("analytics_events")
      .select("visitor_id")
      .eq("event_type", "pageview")
      .limit(100000);
    const totalVisitors = new Set(
      ((allRows as { visitor_id: string }[] | null) ?? []).map((r) => r.visitor_id),
    ).size;

    const previous = { views: prevViews, visitors: prevVisitors.size };
    return {
      ...base,
      current: { views: base.current.views, visitors: currVisitors.size },
      previous,
      change: {
        views: percentChange(base.current.views, previous.views),
        visitors: percentChange(currVisitors.size, previous.visitors),
      },
      totalVisitors,
      hasData: base.current.views > 0,
      configured: true,
    };
  } catch {
    return { ...EMPTY, configured: true };
  }
}

export const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|headlesschrome|phantomjs|lighthouse|pagespeed|pingdom|uptime|monitor|curl\/|wget\/|python-requests|go-http-client|axios\/|node-fetch|validator|preview/i;
