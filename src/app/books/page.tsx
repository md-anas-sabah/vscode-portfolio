import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Star } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { books } from "@/data/books";

export const metadata: Metadata = {
  title: "Books",
  description: "The personal bookshelf of Md Anas Sabah — books I'm reading, have read, or want to read.",
  alternates: { canonical: "/books" },
};

const STATUS_ORDER = ["Reading", "Read", "Want to read"] as const;

export default function BooksPage() {
  const grouped = STATUS_ORDER.map((status) => ({
    status,
    items: books.filter((book) => book.status === status),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Books"
        description="A running shelf of what I'm reading, what I've finished and what's queued up next."
      />

      {grouped.length === 0 ? (
        <EmptyState
          icon={<BookOpen />}
          title="The bookshelf is empty for now."
          description="No book list has been added to the portfolio yet, so this page stays honestly empty instead of showing placeholder titles. Recommendations are very welcome in the meantime."
        >
          <Link
            href="/guestbook"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Recommend a book
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {grouped.map((group) => (
            <section key={group.status} aria-label={group.status}>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[15px] font-semibold tracking-tight text-foreground">
                  {group.status}
                </h2>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                  {group.items.length}
                </span>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {group.items.map((book) => (
                  <li key={book.slug} className="surface-card flex gap-3.5 p-3.5">
                    <div className="relative h-[108px] w-[74px] shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
                      {book.cover ? (
                        <Image
                          src={book.cover}
                          alt={`Cover of ${book.title}`}
                          fill
                          sizes="74px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="grid size-full place-items-center font-mono text-lg font-semibold text-accent/70">
                          {book.title.slice(0, 2)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[13.5px] font-semibold leading-snug tracking-tight text-foreground">
                          {book.link ? (
                            <a
                              href={book.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-accent"
                            >
                              {book.title}
                            </a>
                          ) : (
                            book.title
                          )}
                        </h3>
                        {/* <Badge variant="outline">{book.status}</Badge> */}
                      </div>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">{book.author}</p>
                      {typeof book.rating === "number" && (
                        <p
                          className="mt-1.5 flex items-center gap-0.5 text-accent"
                          aria-label={`Rated ${book.rating} out of 5`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className="size-3"
                              fill={i < book.rating! ? "currentColor" : "none"}
                              aria-hidden
                            />
                          ))}
                        </p>
                      )}
                      {book.note && (
                        <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
                          {book.note}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
