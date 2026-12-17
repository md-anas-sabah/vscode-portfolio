"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, PenLine, Search, X } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { Input } from "@/components/ui/input";
import type { BlogPostSummary } from "@/types";
import { cn } from "@/lib/utils";

interface BlogExplorerProps {
  posts: BlogPostSummary[];
  tags: { tag: string; count: number }[];
  initialTag?: string | null;
}

const PER_PAGE_OPTIONS = [10, 20, 50] as const;

/** Client-side search, tag filter and pagination over the preloaded posts. */
export function BlogExplorer({ posts, tags, initialTag = null }: BlogExplorerProps) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(initialTag);
  const [perPage, setPerPage] = useState<number>(10);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((tag) => tag.includes(q))
      );
    });
  }, [posts, query, activeTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  const visible = filtered.slice(start, start + perPage);

  const resetTo = (fn: () => void) => {
    fn();
    setPage(1);
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    const from = Math.max(2, safePage - 1);
    const to = Math.min(totalPages - 1, safePage + 1);
    if (from > 2) pages.push("ellipsis");
    for (let i = from; i <= to; i++) pages.push(i);
    if (to < totalPages - 1) pages.push("ellipsis");
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => resetTo(() => setQuery(event.target.value))}
              placeholder="Search articles by title, topic or tag…"
              aria-label="Search articles"
              className="h-9 pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => resetTo(() => setQuery(""))}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <label className="inline-flex shrink-0 items-center gap-2 text-[11.5px] text-muted-foreground">
            Per page
            <select
              value={perPage}
              onChange={(event) => resetTo(() => setPerPage(Number(event.target.value)))}
              className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs text-foreground outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
              aria-label="Articles per page"
            >
              {PER_PAGE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tag">
            <button
              type="button"
              aria-pressed={activeTag === null}
              onClick={() => resetTo(() => setActiveTag(null))}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activeTag === null
                  ? "border-accent/40 bg-accent-soft text-accent"
                  : "border-border bg-surface text-muted-foreground hover:text-foreground",
              )}
            >
              All ({posts.length})
            </button>
            {tags.map(({ tag, count }) => (
              <button
                key={tag}
                type="button"
                aria-pressed={activeTag === tag}
                onClick={() => resetTo(() => setActiveTag(activeTag === tag ? null : tag))}
                className={cn(
                  "rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activeTag === tag
                    ? "border-accent/40 bg-accent-soft text-accent"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground",
                )}
              >
                #{tag}{" "}
                <span className="opacity-60">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Result count */}
      <p className="mt-4 font-mono text-[11px] text-muted-foreground" aria-live="polite">
        {filtered.length === 0
          ? "No matching articles"
          : `Showing ${start + 1}–${Math.min(start + perPage, filtered.length)} of ${filtered.length} article${
              filtered.length === 1 ? "" : "s"
            }`}
      </p>

      {/* List */}
      {visible.length > 0 ? (
        <div className="mt-3 space-y-3">
          {visible.map((post) => (
            <ArticleCard key={`${post.source}-${post.slug}`} post={post} />
          ))}
        </div>
      ) : (
        <div className="surface-card mt-3 flex flex-col items-center px-6 py-10 text-center">
          <span className="grid size-10 place-items-center rounded-xl border border-border bg-surface-muted text-muted-foreground">
            <PenLine className="size-4.5" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-foreground">
            {posts.length === 0 ? "No articles published yet." : "No articles match your filters."}
          </h3>
          <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
            {posts.length === 0
              ? "Posts from DEV Community and local MDX notes will show up here once they're published."
              : "Try a different search term or clear the active tag."}
          </p>
          {(query || activeTag) && (
            <button
              type="button"
              onClick={() =>
                resetTo(() => {
                  setQuery("");
                  setActiveTag(null);
                })
              }
              className="mt-3.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-1">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" />
          </button>
          {pageNumbers.map((item, index) =>
            item === "ellipsis" ? (
              <span key={`e-${index}`} className="px-1.5 text-xs text-muted-foreground" aria-hidden>
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => setPage(item)}
                aria-current={item === safePage ? "page" : undefined}
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-lg border font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item === safePage
                    ? "border-accent/50 bg-accent-soft font-semibold text-accent"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground",
                )}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Next page"
          >
            <ChevronRight className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
