import Link from "next/link";
import { ArrowRight, MessageSquare, Pin } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { listGuestbookEntries } from "@/lib/guestbook";
import { formatDate } from "@/lib/utils";

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

/** Latest approved guestbook notes. Honest empty/unconfigured states. */
export async function GuestbookPreview() {
  const { configured, entries } = await listGuestbookEntries({ limit: 3 });

  return (
    <section aria-labelledby="guestbook-preview-heading">
      <SectionHeading
        index="07"
        eyebrow="visitors"
        title="From the guestbook"
        description="Notes from people who stopped by. Sign in with GitHub or Google to leave yours."
        action={
          <Button asChild variant="ghost" size="xs">
            <Link href="/guestbook">
              Open guestbook
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      {entries.length > 0 ? (
        <ul className="grid gap-3 sm:grid-cols-3">
          {entries.map((entry) => (
            <li key={entry.id} className="surface-card flex flex-col p-3.5">
              <div className="flex items-center gap-2">
                <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface-muted font-mono text-[10px] font-semibold text-accent">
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
                    initials(entry.authorName)
                  )}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate text-[12.5px] font-semibold text-foreground">
                    {entry.isPinned && <Pin className="size-3 shrink-0 text-accent" />}
                    {entry.authorName}
                  </p>
                  <p className="font-mono text-[10px] text-muted-foreground">
                    {formatDate(entry.createdAt)}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 line-clamp-4 whitespace-pre-line text-[12.5px] leading-relaxed text-muted-foreground">
                {entry.message}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="surface-card flex flex-col items-center px-6 py-8 text-center">
          <MessageSquare className="size-5 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">
            {configured
              ? "No guestbook notes yet."
              : "The guestbook isn't connected yet."}
          </p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
            {configured
              ? "Be the first to leave a note — it only takes a moment."
              : "Once Supabase is configured, notes from visitors will show up here and on the guestbook page."}
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3.5">
            <Link href="/guestbook">Visit the guestbook</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
