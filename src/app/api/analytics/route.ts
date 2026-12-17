import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BOT_UA_PATTERN } from "@/lib/analytics/summary";

const COOKIE_NAME = "anas_vid";
const ONE_YEAR = 60 * 60 * 24 * 365;

function sanitizePath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.split("?")[0]?.split("#")[0]?.trim() ?? "";
  if (!value.startsWith("/") || value.length > 300) return null;
  if (value.startsWith("/admin") || value.startsWith("/api") || value.startsWith("/auth")) {
    return null;
  }
  return value;
}

function sanitizeReferrerHost(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase().slice(0, 120);
  if (!trimmed) return null;
  // Only hostname-shaped values are stored.
  return /^[a-z0-9.-]+$/.test(trimmed) ? trimmed : null;
}

/**
 * First-party page-view collector.
 * - one random visitor id cookie (no fingerprinting, no IP storage)
 * - bot user-agents are ignored
 * - /admin, /api and /auth paths are never recorded
 */
export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || BOT_UA_PATTERN.test(userAgent)) {
    return NextResponse.json({ ok: true, recorded: false });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid body." }, { status: 400 });
  }

  const payload = body as { path?: unknown; referrerHost?: unknown };
  const path = sanitizePath(payload.path);
  if (!path) {
    return NextResponse.json({ ok: true, recorded: false });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ ok: true, recorded: false, configured: false });
  }

  let visitorId = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);

  let isNewVisitor = false;
  if (!visitorId || !/^[a-f0-9-]{16,64}$/i.test(visitorId)) {
    visitorId = crypto.randomUUID();
    isNewVisitor = true;
  }

  try {
    const { error } = await admin.from("analytics_events").insert({
      visitor_id: visitorId,
      event_type: "pageview",
      path,
      referrer_host: sanitizeReferrerHost(payload.referrerHost),
    });
    if (error) {
      return NextResponse.json({ ok: true, recorded: false });
    }
  } catch {
    return NextResponse.json({ ok: true, recorded: false });
  }

  const response = NextResponse.json({ ok: true, recorded: true });
  if (isNewVisitor) {
    response.cookies.set(COOKIE_NAME, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ONE_YEAR,
      path: "/",
    });
  }
  return response;
}
