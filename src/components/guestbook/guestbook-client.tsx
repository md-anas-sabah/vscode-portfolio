"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  Check,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Pin,
  PinOff,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { GitHubIcon, GoogleIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { usePreferences } from "@/components/layout/preferences-provider";
import type { GuestbookEntry } from "@/types";
import { cn, formatDate } from "@/lib/utils";

const MAX_LENGTH = 280;

function relativeTime(iso: string) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const seconds = Math.round((then - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (abs < 60) return rtf.format(Math.round(seconds), "second");
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(seconds / 86400), "day");
  if (abs < 86400 * 365) return rtf.format(Math.round(seconds / (86400 * 30)), "month");
  return rtf.format(Math.round(seconds / (86400 * 365)), "year");
}

function displayName(user: User | null) {
  if (!user) return "";
  const meta = (user.user_metadata ?? {}) as {
    full_name?: string;
    name?: string;
    user_name?: string;
    email?: string;
  };
  return meta.full_name || meta.name || meta.user_name || user.email?.split("@")[0] || "Guest";
}

function avatarOf(user: User | null): string | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as { avatar_url?: string; picture?: string };
  return meta.avatar_url || meta.picture || null;
}

interface ComposerProps {
  user: User;
  onCreated: (entry: GuestbookEntry) => void;
}

function Composer({ user, onCreated }: ComposerProps) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { playSound } = usePreferences();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = message.trim();
    if (trimmed.length < 2) {
      toast.error("Write a slightly longer note first.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        entry?: GuestbookEntry;
        error?: string;
      };
      if (!response.ok || !payload.entry) {
        toast.error(payload.error ?? "Could not post your note.");
        return;
      }
      onCreated(payload.entry);
      setMessage("");
      playSound("success");
      toast.success("Your note is live — thanks for signing!");
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="surface-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted font-mono text-[11px] font-semibold text-accent">
          {avatarOf(user) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarOf(user)!} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            displayName(user).slice(0, 2).toUpperCase()
          )}
        </span>
        <div className="min-w-0 flex-1">
          <label htmlFor="guestbook-message" className="mb-1.5 block text-xs font-medium text-foreground/85">
            Writing as <span className="text-foreground">{displayName(user)}</span>
          </label>
          <textarea
            id="guestbook-message"
            value={message}
            onChange={(event) => setMessage(event.target.value.slice(0, MAX_LENGTH))}
            rows={3}
            placeholder="Leave a note — a hello, feedback, or something you liked…"
            className="flex w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground/70 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
          />
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <span
              className={cn(
                "font-mono text-[10.5px] tabular-nums",
                message.length > MAX_LENGTH - 30 ? "text-warning" : "text-muted-foreground",
              )}
            >
              {message.length}/{MAX_LENGTH}
            </span>
            <Button type="submit" size="sm" disabled={submitting || message.trim().length < 2}>
              {submitting ? <Loader2 className="animate-spin" /> : <Send />}
              Post note
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

interface EntryCardProps {
  entry: GuestbookEntry;
  user: User | null;
  isAdmin: boolean;
  onChanged: (entry: GuestbookEntry) => void;
  onRemoved: (id: string) => void;
  onRequireAuth: () => void;
}

function EntryCard({ entry, user, isAdmin, onChanged, onRemoved, onRequireAuth }: EntryCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.message);
  const [busy, setBusy] = useState<string | null>(null);
  const { playSound } = usePreferences();

  const patch = async (body: Record<string, unknown>, key: string) => {
    setBusy(key);
    try {
      const response = await fetch(`/api/guestbook/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        entry?: { message?: string };
        error?: string;
      };
      if (!response.ok) {
        toast.error(payload.error ?? "Could not update the note.");
        return false;
      }
      return true;
    } catch {
      toast.error("Network error — please try again.");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const toggleLike = async () => {
    if (!user) {
      toast.info("Sign in to like notes.");
      onRequireAuth();
      return;
    }
    if (busy) return;
    setBusy("like");
    const nextLiked = !entry.likedByMe;
    // Optimistic update
    onChanged({
      ...entry,
      likedByMe: nextLiked,
      likeCount: Math.max(0, entry.likeCount + (nextLiked ? 1 : -1)),
    });
    try {
      const response = await fetch(`/api/guestbook/${entry.id}/like`, {
        method: nextLiked ? "POST" : "DELETE",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        liked?: boolean;
        likeCount?: number;
        error?: string;
      };
      if (!response.ok) {
        // Revert
        onChanged(entry);
        toast.error(payload.error ?? "Could not update the like.");
        return;
      }
      onChanged({
        ...entry,
        likedByMe: payload.liked ?? nextLiked,
        likeCount: payload.likeCount ?? entry.likeCount,
      });
      if (nextLiked) playSound("click");
    } catch {
      onChanged(entry);
      toast.error("Network error — please try again.");
    } finally {
      setBusy(null);
    }
  };

  const saveEdit = async () => {
    const trimmed = draft.trim();
    if (trimmed.length < 2) {
      toast.error("Message is too short.");
      return;
    }
    const ok = await patch({ message: trimmed }, "edit");
    if (ok) {
      onChanged({ ...entry, message: trimmed, updatedAt: new Date().toISOString() });
      setEditing(false);
      toast.success("Note updated.");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this note permanently?")) return;
    setBusy("delete");
    try {
      const response = await fetch(`/api/guestbook/${entry.id}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        toast.error(payload.error ?? "Could not delete the note.");
        return;
      }
      onRemoved(entry.id);
      toast.success("Note deleted.");
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setBusy(null);
    }
  };

  const moderate = async (body: Record<string, unknown>, key: string) => {
    const ok = await patch(body, key);
    if (ok) {
      onChanged({ ...entry, ...body });
      toast.success("Guestbook updated.");
    }
  };

  return (
    <li
      className={cn(
        "surface-card p-3.5 sm:p-4",
        entry.isPinned && "border-accent/35",
        entry.isHidden && "opacity-70",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted font-mono text-[10.5px] font-semibold text-accent">
          {entry.authorAvatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.authorAvatarUrl}
              alt=""
              className="size-full object-cover"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          ) : (
            entry.authorName.slice(0, 2).toUpperCase()
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[13px] font-semibold text-foreground">{entry.authorName}</span>
            {entry.isOwner && (
              <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-accent">
                You
              </span>
            )}
            {entry.isPinned && (
              <span className="inline-flex items-center gap-0.5 rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-accent">
                <Pin className="size-2.5" /> Pinned
              </span>
            )}
            {isAdmin && entry.isHidden === true && (
              <span className="rounded bg-danger/10 px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-danger">
                Hidden
              </span>
            )}
            {isAdmin && entry.isApproved === false && (
              <span className="rounded bg-warning/10 px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-warning">
                Unapproved
              </span>
            )}
            <time
              dateTime={entry.createdAt}
              title={formatDate(entry.createdAt, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: undefined,
              })}
              className="font-mono text-[10.5px] text-muted-foreground"
              suppressHydrationWarning
            >
              {relativeTime(entry.createdAt)}
            </time>
          </div>

          {editing ? (
            <div className="mt-2">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, MAX_LENGTH))}
                rows={3}
                aria-label="Edit your note"
                className="flex w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/20"
              />
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {draft.length}/{MAX_LENGTH}
                </span>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setEditing(false);
                      setDraft(entry.message);
                    }}
                    disabled={busy === "edit"}
                  >
                    <X /> Cancel
                  </Button>
                  <Button type="button" size="xs" onClick={() => void saveEdit()} disabled={busy === "edit"}>
                    {busy === "edit" ? <Loader2 className="animate-spin" /> : <Check />}
                    Save
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-1.5 whitespace-pre-line break-words text-[13.5px] leading-relaxed text-foreground/90">
              {entry.message}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => void toggleLike()}
              disabled={busy === "like"}
              aria-pressed={entry.likedByMe}
              aria-label={
                entry.likedByMe
                  ? `Unlike this note (${entry.likeCount} likes)`
                  : `Like this note (${entry.likeCount} likes)`
              }
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
                entry.likedByMe
                  ? "border-danger/30 bg-danger/10 text-danger"
                  : "border-border bg-surface text-muted-foreground hover:border-danger/30 hover:text-danger",
              )}
            >
              <Heart className="size-3.5" fill={entry.likedByMe ? "currentColor" : "none"} />
              <span className="font-mono tabular-nums">{entry.likeCount}</span>
            </button>

            {entry.isOwner && !editing && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Pencil className="size-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void remove()}
                  disabled={busy === "delete"}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </>
            )}

            {isAdmin && (
              <span className="ml-auto inline-flex flex-wrap items-center gap-1 rounded-lg border border-dashed border-border px-1.5 py-1">
                <span className="px-1 font-mono text-[9.5px] uppercase tracking-wide text-muted-foreground">
                  Mod
                </span>
                <button
                  type="button"
                  onClick={() => void moderate({ isPinned: !entry.isPinned }, "pin")}
                  disabled={busy === "pin"}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  title={entry.isPinned ? "Unpin" : "Pin to top"}
                >
                  {entry.isPinned ? <PinOff className="size-3" /> : <Pin className="size-3" />}
                  {entry.isPinned ? "Unpin" : "Pin"}
                </button>
                <button
                  type="button"
                  onClick={() => void moderate({ isHidden: !entry.isHidden }, "hide")}
                  disabled={busy === "hide"}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {entry.isHidden ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                  {entry.isHidden ? "Show" : "Hide"}
                </button>
                {entry.isApproved === false && (
                  <button
                    type="button"
                    onClick={() => void moderate({ isApproved: true }, "approve")}
                    disabled={busy === "approve"}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-success hover:bg-success/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check className="size-3" /> Approve
                  </button>
                )}
                {!entry.isOwner && (
                  <button
                    type="button"
                    onClick={() => void remove()}
                    disabled={busy === "delete"}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 className="size-3" />
                  </button>
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * Guestbook client: OAuth sign-in (GitHub / Google), post / edit / delete
 * your own notes, like any note, and moderate everything as an admin.
 */
export function GuestbookClient() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState<string | null>(null);
  const composerRef = useRef<HTMLDivElement>(null);

  const supabase = useMemo(() => createClient(), []);

  const loadEntries = useCallback(async (showAll: boolean) => {
    try {
      const response = await fetch(`/api/guestbook${showAll ? "?all=1" : ""}`, { cache: "no-store" });
      const payload = (await response.json()) as { configured?: boolean; entries?: GuestbookEntry[] };
      setConfigured(Boolean(payload.configured));
      setEntries(payload.entries ?? []);
    } catch {
      setConfigured(false);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auth state + initial data
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (auth === "error") setAuthMessage("Sign-in didn't complete. Please try again.");
    if (auth === "unconfigured") setAuthMessage("Sign-in isn't configured on this deployment yet.");

    void loadEntries(false);

    if (!supabase) {
      setAuthReady(true);
      return;
    }
    /* eslint-enable react-hooks/set-state-in-effect */

    let active = true;
    const client = supabase;
    client.auth.getUser().then(async ({ data }: Awaited<ReturnType<typeof client.auth.getUser>>) => {
      if (!active) return;
      const nextUser = data.user ?? null;
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const response = await fetch("/api/admin/overview", { cache: "no-store" });
          const admin = response.ok;
          if (!active) return;
          setIsAdmin(admin);
          if (admin) await loadEntries(true);
        } catch {
          // Non-admin or offline; keep public list.
        }
      }
    });

    const { data: subscription } = client.auth.onAuthStateChange(
      (_event: string, session: { user?: User | null } | null) => {
        setUser((session?.user as User | null) ?? null);
        setAuthReady(true);
      },
    );

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [supabase, loadEntries]);

  const signIn = async (provider: "github" | "google") => {
    if (!supabase) {
      toast.error("Sign-in isn't configured yet — Supabase environment variables are missing.");
      return;
    }
    setSigningIn(provider);
    setAuthMessage(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/guestbook`,
        },
      });
      if (error) {
        setAuthMessage("Could not start sign-in. Please try again.");
        setSigningIn(null);
      }
    } catch {
      setAuthMessage("Could not start sign-in. Please try again.");
      setSigningIn(null);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    toast.success("Signed out.");
    await loadEntries(false);
  };

  const handleCreated = (entry: GuestbookEntry) => {
    setEntries((prev) => [entry, ...prev]);
  };

  const handleChanged = (updated: GuestbookEntry) => {
    setEntries((prev) =>
      prev
        .map((item) => (item.id === updated.id ? updated : item))
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }),
    );
  };

  const handleRemoved = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const requireAuth = () => {
    document.getElementById("guestbook-auth")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const stats = useMemo(() => {
    const likes = entries.reduce((sum, entry) => sum + entry.likeCount, 0);
    return { total: entries.length, likes };
  }, [entries]);

  return (
    <div className="space-y-5">
      {/* Auth card */}
      <section id="guestbook-auth" aria-label="Guestbook account" className="surface-card p-4 sm:p-5">
        {!authReady ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Checking your session…
          </div>
        ) : user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted font-mono text-[11px] font-semibold text-accent">
                {avatarOf(user) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarOf(user)!} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  displayName(user).slice(0, 2).toUpperCase()
                )}
              </span>
              <div>
                <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-foreground">
                  {displayName(user)}
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-wide text-accent">
                      <ShieldCheck className="size-2.5" /> Moderator
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Signed in{user.email ? ` as ${user.email}` : ""}
                  {isAdmin ? " · viewing hidden and unapproved notes" : ""}
                </p>
              </div>
            </div>
            <Button type="button" variant="ghost" size="sm" onClick={() => void signOut()}>
              <LogOut /> Sign out
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-[13.5px] font-semibold tracking-tight text-foreground">
              Sign in to leave a note
            </p>
            <p className="mt-1 max-w-lg text-[12.5px] leading-relaxed text-muted-foreground">
              The guestbook uses GitHub or Google sign-in only to verify you&apos;re a real
              person and to let you edit your own notes. No passwords, no email lists.
            </p>
            {authMessage && (
              <p role="alert" className="mt-2.5 rounded-lg border border-warning/25 bg-warning/10 px-3 py-2 text-[12px] text-warning">
                {authMessage}
              </p>
            )}
            <div className="mt-3.5 flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => void signIn("github")}
                disabled={signingIn !== null || !supabase}
                className="h-8"
              >
                {signingIn === "github" ? <Loader2 className="animate-spin" /> : <GitHubIcon className="size-3.5" />}
                Continue with GitHub
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void signIn("google")}
                disabled={signingIn !== null || !supabase}
                className="h-8"
              >
                {signingIn === "google" ? <Loader2 className="animate-spin" /> : <GoogleIcon className="size-3.5" />}
                Continue with Google
              </Button>
            </div>
            {!supabase && (
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
                Sign-in is unavailable until Supabase and the OAuth providers are configured —
                see <span className="font-mono">MANUAL_SETUP.md</span>.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Composer */}
      {user && supabase && (
        <div ref={composerRef}>
          <Composer user={user} onCreated={handleCreated} />
        </div>
      )}

      {/* List header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
          Notes from visitors
        </h2>
        {configured && (
          <p className="font-mono text-[10.5px] text-muted-foreground">
            {stats.total} note{stats.total === 1 ? "" : "s"} · {stats.likes} like{stats.likes === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {/* List */}
      {loading ? (
        <ul className="space-y-3" aria-busy="true" aria-label="Loading guestbook">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="surface-card animate-pulse space-y-2.5 p-4">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-full bg-surface-muted" />
                <div className="h-3 w-32 rounded bg-surface-muted" />
              </div>
              <div className="h-3 w-[88%] rounded bg-surface-muted" />
              <div className="h-3 w-[62%] rounded bg-surface-muted" />
            </li>
          ))}
        </ul>
      ) : !configured ? (
        <div className="surface-card flex flex-col items-center px-6 py-10 text-center">
          <span className="grid size-11 place-items-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
            <MessageSquare className="size-5" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            The guestbook isn&apos;t connected yet.
          </h3>
          <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            Supabase isn&apos;t configured for this deployment, so notes can&apos;t be loaded or
            saved right now. The page will start working as soon as the database environment
            variables are added — no code changes needed.
          </p>
        </div>
      ) : entries.length === 0 ? (
        <div className="surface-card flex flex-col items-center px-6 py-10 text-center">
          <span className="grid size-11 place-items-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
            <MessageSquare className="size-5" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-foreground">No notes yet.</h3>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            Be the first to sign the guestbook. Sign in above and leave a short hello.
          </p>
          {!user && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3.5"
              onClick={requireAuth}
            >
              <LogIn /> Sign in to write the first note
            </Button>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              user={user}
              isAdmin={isAdmin}
              onChanged={handleChanged}
              onRemoved={handleRemoved}
              onRequireAuth={requireAuth}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
