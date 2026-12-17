"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  BarChart3,
  Check,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  MessageSquare,
  Pin,
  PinOff,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";
import type { AnalyticsSummary } from "@/types/analytics";
import type { ContactMessage, GuestbookEntry } from "@/types";

interface Overview {
  messages: number;
  unreadMessages: number;
  guestbookEntries: number;
  hiddenEntries: number;
  guestbookLikes: number;
  analytics: AnalyticsSummary;
}

type Tab = "overview" | "messages" | "guestbook";

function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
}) {
  return (
    <div className="surface-card p-4">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        <span className="text-muted-foreground [&_svg]:size-3.5">{icon}</span>
      </div>
      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function AdminDashboard({
  name,
  email,
  signOutAction,
}: {
  name: string;
  email: string;
  signOutAction: () => Promise<void>;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [messages, setMessages] = useState<ContactMessage[] | null>(null);
  const [entries, setEntries] = useState<GuestbookEntry[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, messagesRes, guestbookRes] = await Promise.all([
        fetch("/api/admin/overview", { cache: "no-store" }),
        fetch("/api/admin/contact", { cache: "no-store" }),
        fetch("/api/guestbook?all=1", { cache: "no-store" }),
      ]);
      if (overviewRes.ok) setOverview((await overviewRes.json()) as Overview);
      if (messagesRes.ok) {
        const data = (await messagesRes.json()) as { messages?: ContactMessage[] };
        setMessages(data.messages ?? []);
      }
      if (guestbookRes.ok) {
        const data = (await guestbookRes.json()) as { entries?: GuestbookEntry[] };
        setEntries(data.entries ?? []);
      }
    } catch {
      toast.error("Could not load the dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch on mount; loadAll manages its own loading state.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll();
  }, [loadAll]);

  const setMessageRead = async (id: string, isRead: boolean) => {
    setBusyId(id);
    try {
      const response = await fetch("/api/admin/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isRead }),
      });
      if (!response.ok) {
        toast.error("Could not update the message.");
        return;
      }
      setMessages((prev) =>
        (prev ?? []).map((m) => (m.id === id ? { ...m, isRead } : m)),
      );
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              unreadMessages: Math.max(
                0,
                prev.unreadMessages + (isRead ? -1 : 1),
              ),
            }
          : prev,
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteMessage = async (id: string) => {
    if (!window.confirm("Delete this message permanently?")) return;
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/contact?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        toast.error("Could not delete the message.");
        return;
      }
      setMessages((prev) => (prev ?? []).filter((m) => m.id !== id));
      toast.success("Message deleted.");
    } finally {
      setBusyId(null);
    }
  };

  const moderateEntry = async (entry: GuestbookEntry, body: Record<string, unknown>) => {
    setBusyId(entry.id);
    try {
      const response = await fetch(`/api/guestbook/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        toast.error(payload.error ?? "Could not update the note.");
        return;
      }
      setEntries((prev) =>
        (prev ?? [])
          .map((item) => (item.id === entry.id ? { ...item, ...body } : item))
          .sort((a, b) => {
            if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }),
      );
      toast.success("Guestbook updated.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteEntry = async (entry: GuestbookEntry) => {
    if (!window.confirm("Delete this guestbook note permanently?")) return;
    setBusyId(entry.id);
    try {
      const response = await fetch(`/api/guestbook/${entry.id}`, { method: "DELETE" });
      if (!response.ok) {
        toast.error("Could not delete the note.");
        return;
      }
      setEntries((prev) => (prev ?? []).filter((item) => item.id !== entry.id));
      toast.success("Note deleted.");
    } finally {
      setBusyId(null);
    }
  };

  const unread = useMemo(() => (messages ?? []).filter((m) => !m.isRead).length, [messages]);

  const tabs: { id: Tab; label: string; count?: number; icon: ReactNode }[] = [
    { id: "overview", label: "Overview", icon: <BarChart3 /> },
    { id: "messages", label: "Messages", count: unread, icon: <Inbox /> },
    { id: "guestbook", label: "Guestbook", icon: <MessageSquare /> },
  ];

  return (
    <div>
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1 flex items-center gap-1.5">
            <ShieldCheck className="size-3 text-accent" /> Admin dashboard
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Welcome back, {name.split(" ")[0] || "Anas"}.
          </h1>
          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadAll()}
            disabled={loading}
          >
            <RefreshCw className={cn(loading && "animate-spin")} /> Refresh
          </Button>
          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="sm">
              Sign out
            </Button>
          </form>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Admin sections" className="mt-6 flex flex-wrap gap-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5",
              tab === item.id
                ? "border-accent/40 bg-accent-soft text-accent"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {item.icon}
            {item.label}
            {typeof item.count === "number" && item.count > 0 && (
              <span className="ml-0.5 rounded-full bg-accent px-1.5 py-0.5 font-mono text-[9.5px] font-semibold leading-none text-accent-foreground">
                {item.count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {loading && !overview ? (
          <div className="flex items-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading dashboard…
          </div>
        ) : tab === "overview" ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Views · 30d"
                value={(overview?.analytics.current.views ?? 0).toLocaleString("en-US")}
                hint={
                  overview?.analytics.configured
                    ? `${overview.analytics.totalVisitors.toLocaleString("en-US")} unique visitors all-time`
                    : "Analytics not connected"
                }
                icon={<Eye />}
              />
              <StatCard
                label="Visitors · 30d"
                value={(overview?.analytics.current.visitors ?? 0).toLocaleString("en-US")}
                hint="First-party visitor cookie"
                icon={<Users />}
              />
              <StatCard
                label="Unread messages"
                value={overview?.unreadMessages ?? 0}
                hint={`${overview?.messages ?? 0} total`}
                icon={<Mail />}
              />
              <StatCard
                label="Guestbook"
                value={overview?.guestbookEntries ?? 0}
                hint={`${overview?.guestbookLikes ?? 0} likes · ${overview?.hiddenEntries ?? 0} hidden/unapproved`}
                icon={<MessageSquare />}
              />
            </div>

            <div className="surface-card p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-semibold tracking-tight text-foreground">
                  Last 30 days
                </h2>
                <Badge variant="outline">Aggregate only</Badge>
              </div>
              {overview?.analytics.configured && overview.analytics.days.length > 0 ? (
                <div className="mt-4 space-y-1.5">
                  {overview.analytics.days.slice(-14).map((day) => {
                    const max = Math.max(
                      1,
                      ...overview.analytics.days.map((d) => d.views),
                    );
                    return (
                      <div key={day.date} className="flex items-center gap-3">
                        <span className="w-14 shrink-0 font-mono text-[10px] text-muted-foreground">
                          {day.label}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className="h-full rounded-full bg-accent/80"
                            style={{ width: `${Math.max(2, (day.views / max) * 100)}%` }}
                          />
                        </div>
                        <span className="w-20 shrink-0 text-right font-mono text-[10.5px] tabular-nums text-muted-foreground">
                          {day.views} v · {day.visitors} u
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                  {overview?.analytics.configured
                    ? "Connected — no visits recorded yet in this window."
                    : "Supabase analytics isn't configured for this deployment."}
                </p>
              )}
            </div>
          </div>
        ) : tab === "messages" ? (
          <section aria-label="Contact messages">
            {!messages || messages.length === 0 ? (
              <div className="surface-card flex flex-col items-center px-6 py-10 text-center">
                <Inbox className="size-5 text-muted-foreground" />
                <h2 className="mt-2 text-sm font-semibold text-foreground">No messages yet.</h2>
                <p className="mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">
                  Messages sent through the contact form will appear here.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {messages.map((message) => (
                  <li
                    key={message.id}
                    className={cn(
                      "surface-card p-4",
                      !message.isRead && "border-accent/35",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-foreground">
                          {message.name}
                          {!message.isRead && (
                            <Badge className="px-1.5 py-0 text-[9.5px]">New</Badge>
                          )}
                        </p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-[10.5px] text-muted-foreground">
                          <a href={`mailto:${message.email}`} className="text-accent hover:underline">
                            {message.email}
                          </a>
                          <span aria-hidden>·</span>
                          <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={busyId === message.id}
                          onClick={() => void setMessageRead(message.id, !message.isRead)}
                        >
                          {message.isRead ? <MailOpen /> : <Mail />}
                          {message.isRead ? "Mark unread" : "Mark read"}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="xs"
                          disabled={busyId === message.id}
                          onClick={() => void deleteMessage(message.id)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2.5 whitespace-pre-line break-words rounded-lg border border-border bg-surface-muted/50 px-3 py-2.5 text-[13px] leading-relaxed text-foreground/90">
                      {message.message}
                    </p>
                    <a
                      href={`mailto:${message.email}?subject=${encodeURIComponent("Re: your portfolio message")}`}
                      className="mt-2.5 inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-strong"
                    >
                      <Mail className="size-3" /> Reply by email
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <section aria-label="Guestbook moderation">
            <p className="mb-3 text-[12px] leading-relaxed text-muted-foreground">
              New notes are published immediately. Hide, pin, approve or delete anything here.
              {" "}
              <Link href="/guestbook" className="text-accent hover:underline">
                Open the public guestbook ↗
              </Link>
            </p>
            {!entries || entries.length === 0 ? (
              <div className="surface-card flex flex-col items-center px-6 py-10 text-center">
                <MessageSquare className="size-5 text-muted-foreground" />
                <h2 className="mt-2 text-sm font-semibold text-foreground">No guestbook notes yet.</h2>
              </div>
            ) : (
              <ul className="space-y-3">
                {entries.map((entry) => (
                  <li
                    key={entry.id}
                    className={cn(
                      "surface-card p-4",
                      entry.isHidden && "opacity-70",
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted font-mono text-[10.5px] font-semibold text-accent">
                          {entry.authorAvatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={entry.authorAvatarUrl} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            entry.authorName.slice(0, 2).toUpperCase()
                          )}
                        </span>
                        <div>
                          <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-foreground">
                            {entry.authorName}
                            {entry.isPinned && <Badge className="px-1.5 py-0 text-[9.5px]">Pinned</Badge>}
                            {entry.isHidden && <Badge variant="muted" className="px-1.5 py-0 text-[9.5px]">Hidden</Badge>}
                            {entry.isApproved === false && (
                              <Badge variant="outline" className="border-warning/40 px-1.5 py-0 text-[9.5px] text-warning">
                                Unapproved
                              </Badge>
                            )}
                          </p>
                          <p className="font-mono text-[10.5px] text-muted-foreground">
                            {formatDate(entry.createdAt)} · {entry.likeCount} like
                            {entry.likeCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {entry.isApproved === false && (
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            disabled={busyId === entry.id}
                            onClick={() => void moderateEntry(entry, { isApproved: true })}
                          >
                            <Check /> Approve
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={busyId === entry.id}
                          onClick={() => void moderateEntry(entry, { isHidden: !entry.isHidden })}
                        >
                          {entry.isHidden ? <Eye /> : <EyeOff />}
                          {entry.isHidden ? "Show" : "Hide"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={busyId === entry.id}
                          onClick={() => void moderateEntry(entry, { isPinned: !entry.isPinned })}
                        >
                          {entry.isPinned ? <PinOff /> : <Pin />}
                          {entry.isPinned ? "Unpin" : "Pin"}
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="xs"
                          disabled={busyId === entry.id}
                          onClick={() => void deleteEntry(entry)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                    <p className="mt-2.5 whitespace-pre-line break-words rounded-lg border border-border bg-surface-muted/50 px-3 py-2.5 text-[13px] leading-relaxed text-foreground/90">
                      {entry.message}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
