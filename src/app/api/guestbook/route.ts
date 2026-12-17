import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminUser } from "@/lib/admin";
import { listGuestbookEntries } from "@/lib/guestbook";
import { getClientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  message: z.string().trim().min(2, "Message is too short.").max(280, "Message must be 280 characters or fewer."),
  authorName: z.string().trim().max(40).optional(),
});

interface UserMeta {
  full_name?: string;
  name?: string;
  user_name?: string;
  avatar_url?: string;
  picture?: string;
  email?: string;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const wantsAll = url.searchParams.get("all") === "1";

  let viewerId: string | null = null;
  let includeHidden = false;

  if (wantsAll) {
    const user = await getAuthUser();
    if (user && (await isAdminUser(user))) {
      viewerId = user.id;
      includeHidden = true;
    }
  }

  // If no admin view requested, still personalise likedByMe for signed-in users.
  if (!viewerId && !wantsAll) {
    const user = await getAuthUser();
    viewerId = user?.id ?? null;
  }

  const result = await listGuestbookEntries({ viewerId, includeHidden, limit: 200 });
  return NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const admin = createAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "The guestbook isn't connected yet. Supabase environment variables are missing." },
      { status: 503 },
    );
  }

  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to leave a note." }, { status: 401 });
  }

  const limit = rateLimit(getClientKey(request, `guestbook:${user.id}`), 5, 10 * 60 * 1000);
  if (!limit.success) {
    return NextResponse.json(
      { error: "You're posting a little too fast. Please wait a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 },
    );
  }

  const meta = (user.user_metadata ?? {}) as UserMeta;
  const fallbackName =
    meta.full_name || meta.name || meta.user_name || user.email?.split("@")[0] || "Guest";
  const authorName = (parsed.data.authorName?.trim() || fallbackName).slice(0, 40);
  const avatarUrl = meta.avatar_url || meta.picture || null;

  const { data, error } = await admin
    .from("guestbook_entries")
    .insert({
      user_id: user.id,
      author_name: authorName,
      author_avatar_url: avatarUrl,
      message: parsed.data.message,
      is_approved: true,
      is_hidden: false,
      is_pinned: false,
    })
    .select(
      "id, author_name, author_avatar_url, message, created_at, updated_at, is_pinned, is_hidden, is_approved",
    )
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not save your note. Please try again." }, { status: 500 });
  }

  const row = data as {
    id: string;
    author_name: string;
    author_avatar_url: string | null;
    message: string;
    created_at: string;
    updated_at: string;
    is_pinned: boolean;
    is_hidden: boolean;
    is_approved: boolean;
  };

  return NextResponse.json(
    {
      entry: {
        id: row.id,
        authorName: row.author_name,
        authorAvatarUrl: row.author_avatar_url,
        message: row.message,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        likeCount: 0,
        likedByMe: false,
        isPinned: row.is_pinned,
        isHidden: row.is_hidden,
        isApproved: row.is_approved,
        isOwner: true,
      },
    },
    { status: 201 },
  );
}
