import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { BlogPostSummary } from "@/types";

interface ArticleCardProps {
  post: BlogPostSummary;
}

export function ArticleCard({ post }: ArticleCardProps) {
  const isExternal = post.source === "devto";

  return (
    <article className="group border-b border-border last:border-b-0">
      <Link
        href={`/blog/${post.slug}`}
        className="grid gap-1.5 rounded-md py-5 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-x-4"
      >
        <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground sm:block sm:pt-1">
          <time dateTime={post.publishedAt} className="tabular-nums">
            {formatDate(post.publishedAt)}
          </time>
          <span className="hidden sm:mt-0.5 sm:block">{post.readingTime} min read</span>
          <span className="sm:hidden" aria-hidden>
            ·
          </span>
          <span className="sm:hidden">{post.readingTime} min read</span>
        </div>

        <div className="min-w-0">
          <h3 className="flex items-start gap-1.5 text-[17px] font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent sm:text-[18px]">
            <span className="underline-offset-4 group-hover:underline">{post.title}</span>
            <ArrowUpRight className="mt-1 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100" />
          </h3>

          {post.description && (
            <p className="mt-1.5 line-clamp-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
              {post.description}
            </p>
          )}

          {post.tags.length > 0 && (
            <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-muted-foreground/80">
              {post.tags.slice(0, 4).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
              {isExternal && <span>on DEV</span>}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
