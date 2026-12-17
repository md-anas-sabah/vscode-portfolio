import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminUser } from "@/lib/admin";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  message: z.string().trim().min(2).max(280).optional(),
  isHidden: z.boolean().optional(),
  isPinned: z.boolean().optional(),
  isApproved: z.boolean().optional(),
});

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function loadEntry(id: string) {
  const admin = createAdminClient();
  if (!admin) return { admin: null, entry: null as { id: string; user_id: string; is_hidden: boolean; is_approved: boolean } | null };
  const { data, error } = await admin
    .from("guestbook_entries")
    .select("id, user_id, is_hidden, is_approved")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return { admin, entry: null };
  return { admin, entry: data as { id: string; user_id: string; is_hidden: boolean; is_approved: boolean } };
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input." }, { status: 422 });
  }

  const { admin, entry } = await loadEntry(id);
  if (!admin) {
    return NextResponse.json({ error: "Guestbook isn't connected yet." }, { status: 503 });
  }
  if (!entry) {
    return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  }

  const isOwner = entry.user_id === user.id;
  const isAdmin = await isAdminUser(user);

  const update: Record<string, unknown> = {};
  const wantsModeration =
    parsed.data.isHidden !== undefined ||
    parsed.data.isPinned !== undefined ||
    parsed.data.isApproved !== undefined;

  if (wantsModeration && !isAdmin) {
    return NextResponse.json({ error: "Only moderators can change visibility." }, { status: 403 });
  }
  if (parsed.data.isHidden !== undefined) update.is_hidden = parsed.data.isHidden;
  if (parsed.data.isPinned !== undefined) update.is_pinned = parsed.data.isPinned;
  if (parsed.data.isApproved !== undefined) update.is_approved = parsed.data.isApproved;

  if (parsed.data.message !== undefined) {
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ error: "You can only edit your own notes." }, { status: 403 });
    }
    update.message = parsed.data.message;
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  const { data, error } = await admin
    .from("guestbook_entries")
    .update(update)
    .eq("id", id)
    .select("id, message, updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update the entry." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, entry: data });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const user = await getAuthUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const { admin, entry } = await loadEntry(id);
  if (!admin) {
    return NextResponse.json({ error: "Guestbook isn't connected yet." }, { status: 503 });
  }
  if (!entry) {
    return NextResponse.json({ error: "Entry not found." }, { status: 404 });
  }

  const isOwner = entry.user_id === user.id;
  const isAdmin = await isAdminUser(user);
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "You can only delete your own notes." }, { status: 403 });
  }

  const { error } = await admin.from("guestbook_entries").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Could not delete the entry." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
