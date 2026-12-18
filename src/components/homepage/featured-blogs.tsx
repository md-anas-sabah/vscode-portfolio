import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { getAllPosts } from "@/lib/blog";

export async function FeaturedBlogs() {
  const posts = await getAllPosts();
  const featured = posts.slice(0, 3);

  return (
    <section aria-labelledby="featured-blogs-heading">
      <SectionHeading
        index="06"
        eyebrow="writing"
        title="Latest writing"
        description="Notes on engineering, products and things I learn while building."
        action={
          <Link
            href="/blog"
            className="inline-flex items-center gap-1 rounded-md text-[13px] font-medium text-accent transition-colors hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            All posts
            <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      {featured.length > 0 ? (
        <div className="border-t border-border">
          {featured.map((post) => (
            <ArticleCard key={`${post.source}-${post.slug}`} post={post} />
          ))}
        </div>
      ) : (
        <div className="border-t border-border py-8 text-center">
          <p className="mt-2 text-sm font-medium text-foreground">No posts published yet</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
            Articles from DEV Community and local MDX notes will appear here as soon as they
            are available.
          </p>
        </div>
      )}
    </section>
  );
}
