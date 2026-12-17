import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { BlogExplorer } from "@/components/blog/blog-explorer";
import { getAllPosts, getAllTags } from "@/lib/blog";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articles and notes by Md Anas Sabah on software engineering, full-stack development, AI products and building on the web.",
  alternates: {
    canonical: "/blog",
  },
};

interface BlogPageProps {
  searchParams: Promise<{ tag?: string | string[] }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { tag } = await searchParams;
  const initialTag = typeof tag === "string" ? tag.trim().toLowerCase() : null;
  const posts = await getAllPosts();
  const tags = getAllTags(posts);
  const localCount = posts.filter((p) => p.source === "local").length;
  const devCount = posts.length - localCount;

  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Blog"
        description="Notes on engineering, products and things I learn while building — written locally and on DEV Community."
      >
        <p className="font-mono text-[11px] text-muted-foreground">
          {posts.length} article{posts.length === 1 ? "" : "s"}
          {posts.length > 0 && (
            <>
              {" "}
              · {localCount} local · {devCount} from DEV
            </>
          )}
        </p>
      </PageHeader>

      <BlogExplorer posts={posts} tags={tags} initialTag={initialTag} />
    </div>
  );
}
