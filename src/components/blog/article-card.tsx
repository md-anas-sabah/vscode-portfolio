import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { BlogPostSummary } from "@/types";

interface ArticleCardProps {
  post: BlogPostSummary;
  compact?: boolean;
}

export function ArticleCard({ post, compact = false }: ArticleCardProps) {
  const isExternal = post.source === "devto";

  return (
    <article className="surface-card group relative flex gap-3.5 overflow-hidden p-3.5 transition-colors duration-200 hover:border-border-strong sm:gap-4 sm:p-4">
      {!compact && (
        <Link
          href={`/blog/${post.slug}`}
          aria-hidden="true"
          tabIndex={-1}
          className="relative hidden h-[84px] w-[132px] shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted sm:block"
        >
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt=""
              fill
              sizes="132px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="grid size-full place-items-center bg-[radial-gradient(circle_at_1px_1px,var(--dot)_1px,transparent_0)] [background-size:12px_12px] font-mono text-lg font-semibold text-accent/70">
              {post.title.slice(0, 2)}
            </span>
          )}
        </Link>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-muted-foreground">
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3" />
            {post.readingTime} min read
          </span>
          {isExternal && (
            <Badge variant="muted" className="ml-0.5 px-1.5 py-0 text-[9.5px]">
              DEV
            </Badge>
          )}
        </div>

        <h3 className="mt-1 text-[14px] font-semibold leading-snug tracking-tight text-foreground">
          <Link
            href={`/blog/${post.slug}`}
            className="rounded-md outline-none transition-colors after:absolute after:inset-0 hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">
          {post.description}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {post.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
          <ArrowUpRight className="ml-auto size-3.5 text-muted-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
        </div>
      </div>
    </article>
  );
}
