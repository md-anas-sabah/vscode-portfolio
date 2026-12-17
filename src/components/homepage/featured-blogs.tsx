import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";
import { ArticleCard } from "@/components/blog/article-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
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
          <Button asChild variant="ghost" size="xs">
            <Link href="/blog">
              All posts
              <ArrowRight />
            </Link>
          </Button>
        }
      />

      {featured.length > 0 ? (
        <div className="space-y-3">
          {featured.map((post) => (
            <ArticleCard key={`${post.source}-${post.slug}`} post={post} />
          ))}
        </div>
      ) : (
        <div className="surface-card flex flex-col items-center px-6 py-8 text-center">
          <PenLine className="size-5 text-muted-foreground" />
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
