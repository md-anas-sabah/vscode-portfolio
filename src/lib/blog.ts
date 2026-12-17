import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { readingTime } from "@/lib/utils";
import { fetchDevArticle, fetchDevPosts } from "@/lib/devto";
import type { BlogPostSummary } from "@/types";

const BLOG_DIR = path.join(process.cwd(), "src", "content", "blog");

interface LocalFrontmatter {
  title?: string;
  description?: string;
  date?: string;
  tags?: string[] | string;
  coverImage?: string;
  draft?: boolean;
}

export interface LocalPost {
  summary: BlogPostSummary;
  content: string;
}

async function readLocalPostFiles(): Promise<string[]> {
  try {
    const files = await fs.readdir(BLOG_DIR);
    return files.filter((f) => f.endsWith(".mdx")).sort();
  } catch {
    return [];
  }
}

/** Local MDX posts written in this repository. */
export async function getLocalPosts(): Promise<LocalPost[]> {
  const files = await readLocalPostFiles();
  const posts: LocalPost[] = [];

  for (const file of files) {
    try {
      const raw = await fs.readFile(path.join(BLOG_DIR, file), "utf8");
      const { data, content } = matter(raw);
      const fm = data as LocalFrontmatter;
      if (fm.draft === true) continue;

      const slug = file.replace(/\.mdx$/, "");
      const tags = Array.isArray(fm.tags)
        ? fm.tags
        : typeof fm.tags === "string"
          ? fm.tags.split(",")
          : [];

      const summary: BlogPostSummary = {
        slug,
        title: fm.title ?? slug,
        description: fm.description ?? "",
        publishedAt: fm.date ? new Date(fm.date).toISOString() : new Date().toISOString(),
        tags: tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
        readingTime: readingTime(content),
        source: "local",
        url: `/blog/${slug}`,
        coverImage: fm.coverImage,
      };

      posts.push({ summary, content });
    } catch {
      // Skip malformed posts rather than breaking the whole blog.
    }
  }

  return posts.sort(
    (a, b) =>
      new Date(b.summary.publishedAt).getTime() -
      new Date(a.summary.publishedAt).getTime(),
  );
}

/** Local MDX posts + published DEV Community articles, newest first. */
export async function getAllPosts(): Promise<BlogPostSummary[]> {
  const [local, dev] = await Promise.all([getLocalPosts(), fetchDevPosts()]);
  const localSlugs = new Set(local.map((p) => p.summary.slug));
  const merged: BlogPostSummary[] = [
    ...local.map((p) => p.summary),
    ...dev.filter((p) => !localSlugs.has(p.slug)),
  ];

  return merged.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime() ||
      a.title.localeCompare(b.title),
  );
}

export type ResolvedPost =
  | { kind: "local"; summary: BlogPostSummary; content: string }
  | {
      kind: "devto";
      summary: BlogPostSummary;
      html: string;
      canonicalUrl: string;
      authorName: string;
      authorUsername: string;
      authorAvatar?: string;
    };

export async function getResolvedPost(slug: string): Promise<ResolvedPost | null> {
  const local = await getLocalPosts();
  const localMatch = local.find((p) => p.summary.slug === slug);
  if (localMatch) {
    return { kind: "local", summary: localMatch.summary, content: localMatch.content };
  }

  const posts = await getAllPosts();
  const devMatch = posts.find((p) => p.slug === slug && p.source === "devto");
  if (!devMatch?.devtoId) return null;

  const article = await fetchDevArticle(devMatch.devtoId);
  if (!article || !article.html) return null;

  return {
    kind: "devto",
    summary: {
      slug: article.slug,
      title: article.title,
      description: article.description,
      publishedAt: article.publishedAt,
      tags: article.tags,
      readingTime: article.readingTime,
      source: "devto",
      url: article.url,
      coverImage: article.coverImage,
      devtoId: article.devtoId,
    },
    html: article.html,
    canonicalUrl: article.canonicalUrl,
    authorName: article.authorName,
    authorUsername: article.authorUsername,
    authorAvatar: article.authorAvatar,
  };
}

export async function getAdjacentPosts(slug: string) {
  const posts = await getAllPosts();
  const index = posts.findIndex((p) => p.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}

export function getAllTags(posts: BlogPostSummary[]) {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag, count]) => ({ tag, count }));
}
