import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { GuestbookEntry } from "@/types";

interface GuestbookRow {
  id: string;
  user_id: string;
  author_name: string;
  author_avatar_url: string | null;
  message: string;
  is_approved: boolean;
  is_hidden: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

interface LikeRow {
  entry_id: string;
  user_id: string;
}

export interface ListGuestbookOptions {
  viewerId?: string | null;
  /** Only honored for admins — includes hidden/unapproved entries. */
  includeHidden?: boolean;
  limit?: number;
}

export interface GuestbookListResult {
  configured: boolean;
  entries: GuestbookEntry[];
}

/**
 * Reads guestbook entries with the service-role client so the browser only
 * ever receives already-filtered, public-shaped rows. Hidden and unapproved
 * entries are excluded unless an admin explicitly requests them.
 */
export async function listGuestbookEntries({
  viewerId = null,
  includeHidden = false,
  limit = 100,
}: ListGuestbookOptions = {}): Promise<GuestbookListResult> {
  const admin = createAdminClient();
  if (!admin) return { configured: false, entries: [] };

  try {
    let query = admin
      .from("guestbook_entries")
      .select(
        "id, user_id, author_name, author_avatar_url, message, is_approved, is_hidden, is_pinned, created_at, updated_at",
      )
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (!includeHidden) {
      query = query.eq("is_approved", true).eq("is_hidden", false);
    }

    const { data, error } = await query;
    if (error || !data) return { configured: true, entries: [] };

    const rows = data as unknown as GuestbookRow[];
    if (rows.length === 0) return { configured: true, entries: [] };

    const ids = rows.map((row) => row.id);
    const { data: likeRows } = await admin
      .from("guestbook_likes")
      .select("entry_id, user_id")
      .in("entry_id", ids);

    const likes = (likeRows as unknown as LikeRow[] | null) ?? [];
    const counts = new Map<string, number>();
    const likedByViewer = new Set<string>();
    for (const like of likes) {
      counts.set(like.entry_id, (counts.get(like.entry_id) ?? 0) + 1);
      if (viewerId && like.user_id === viewerId) likedByViewer.add(like.entry_id);
    }

    const entries: GuestbookEntry[] = rows.map((row) => ({
      id: row.id,
      authorName: row.author_name,
      authorAvatarUrl: row.author_avatar_url,
      message: row.message,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      likeCount: counts.get(row.id) ?? 0,
      likedByMe: likedByViewer.has(row.id),
      isPinned: row.is_pinned,
      isHidden: row.is_hidden,
      isApproved: row.is_approved,
      isOwner: Boolean(viewerId && row.user_id === viewerId),
    }));

    return { configured: true, entries };
  } catch {
    return { configured: true, entries: [] };
  }
}
