import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function requireEntry(id: string) {
  const admin = createAdminClient();
  if (!admin) return { admin: null, exists: false };
  const { data } = await admin
    .from("guestbook_entries")
    .select("id, is_hidden, is_approved")
    .eq("id", id)
    .maybeSingle();
  const row = data as { id: string; is_hidden: boolean; is_approved: boolean } | null;
  return { admin, exists: Boolean(row && !row.is_hidden && row.is_approved) };
}

async function countLikes(admin: NonNullable<ReturnType<typeof createAdminClient>>, id: string) {
  const { count } = await admin
    .from("guestbook_likes")
    .select("id", { count: "exact", head: true })
    .eq("entry_id", id);
  return count ?? 0;
}

export async function POST(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Sign in to like notes." }, { status: 401 });

  const { admin, exists } = await requireEntry(id);
  if (!admin) return NextResponse.json({ error: "Guestbook isn't connected yet." }, { status: 503 });
  if (!exists) return NextResponse.json({ error: "Entry not found." }, { status: 404 });

  const { error } = await admin
    .from("guestbook_likes")
    .insert({ entry_id: id, user_id: user.id });

  // 23505 = duplicate key: already liked, treat as success (idempotent).
  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "Could not like this note." }, { status: 500 });
  }

  return NextResponse.json({ liked: true, likeCount: await countLikes(admin, id) });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "Guestbook isn't connected yet." }, { status: 503 });

  const { error } = await admin
    .from("guestbook_likes")
    .delete()
    .eq("entry_id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: "Could not remove the like." }, { status: 500 });

  return NextResponse.json({ liked: false, likeCount: await countLikes(admin, id) });
}
