import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/analytics/summary";

export const dynamic = "force-dynamic";

const ALLOWED_WINDOWS = new Set([7, 14, 30]);

/** Public aggregate-only analytics summary. Never returns raw visitor rows. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const requested = Number(url.searchParams.get("days") ?? "7");
  const windowDays = ALLOWED_WINDOWS.has(requested) ? requested : 7;

  const summary = await getAnalyticsSummary(windowDays);

  return NextResponse.json(summary, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
