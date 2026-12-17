import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAnalyticsSummary } from "@/lib/analytics/summary";

export const dynamic = "force-dynamic";

/** Admin-only metrics for the dashboard. */
export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (!(await isAdminUser(user))) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json({ error: "Supabase isn't configured." }, { status: 503 });
  }

  const [messages, unread, entries, hidden, likes, summary] = await Promise.all([
    admin.from("contact_messages").select("id", { count: "exact", head: true }),
    admin
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false),
    admin.from("guestbook_entries").select("id", { count: "exact", head: true }),
    admin
      .from("guestbook_entries")
      .select("id", { count: "exact", head: true })
      .or("is_hidden.eq.true,is_approved.eq.false"),
    admin.from("guestbook_likes").select("id", { count: "exact", head: true }),
    getAnalyticsSummary(30),
  ]);

  return NextResponse.json({
    messages: messages.count ?? 0,
    unreadMessages: unread.count ?? 0,
    guestbookEntries: entries.count ?? 0,
    hiddenEntries: hidden.count ?? 0,
    guestbookLikes: likes.count ?? 0,
    analytics: summary,
  });
}
