import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/** Validates that a `next` redirect target is a safe, same-origin path. */
function safeNext(value: string | null): string {
  if (!value) return "/guestbook";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/guestbook";
  }
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));
  const origin = url.origin;

  if (!code) {
    return NextResponse.redirect(`${origin}${next}?auth=error`);
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}${next}?auth=unconfigured`);
  }

  try {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}${next}?auth=error`);
    }
  } catch {
    return NextResponse.redirect(`${origin}${next}?auth=error`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
