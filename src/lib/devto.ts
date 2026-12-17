import "server-only";

import type { BlogPostSummary } from "@/types";

const DEV_API = "https://dev.to/api";
const REVALIDATE_SECONDS = 1800;

interface DevArticleRaw {
  id: number;
  title: string;
  description?: string;
  slug: string;
  url: string;
  canonical_url?: string | null;
  published_at?: string | null;
  tag_list?: string[] | string;
  tags?: string[] | string;
  reading_time_minutes?: number | null;
  cover_image?: string | null;
  social_image?: string | null;
  body_html?: string;
  body_markdown?: string;
  user?: {
    name?: string;
    username?: string;
    profile_image?: string;
    profile_image_90?: string;
  };
}

export interface DevArticleDetail extends BlogPostSummary {
  html: string;
  canonicalUrl: string;
  authorName: string;
  authorUsername: string;
  authorAvatar?: string;
}

function getUsername() {
  return process.env.DEV_TO_USERNAME || "mdanassabah";
}

function parseTags(raw: DevArticleRaw): string[] {
  const value = raw.tag_list ?? raw.tags ?? [];
  const list = Array.isArray(value) ? value : String(value).split(",");
  return list.map((t) => t.trim().toLowerCase()).filter(Boolean);
}

function mapSummary(raw: DevArticleRaw): BlogPostSummary {
  const description =
    (raw.description ?? "").replace(/<[^>]+>/g, "").trim() ||
    `${raw.title} — an article by Md Anas Sabah on DEV Community.`;

  return {
    slug: raw.slug,
    title: raw.title,
    description,
    publishedAt: raw.published_at ?? new Date(0).toISOString(),
    tags: parseTags(raw),
    readingTime: raw.reading_time_minutes || 1,
    source: "devto",
    url: raw.url,
    coverImage: raw.cover_image ?? raw.social_image ?? undefined,
    devtoId: raw.id,
  };
}

async function fetchDevList(): Promise<BlogPostSummary[]> {
  try {
    const response = await fetch(
      `${DEV_API}/articles?username=${encodeURIComponent(getUsername())}&per_page=100`,
      {
        headers: { Accept: "application/json" },
        next: { revalidate: REVALIDATE_SECONDS },
      },
    );
    if (!response.ok) return [];
    const data = (await response.json()) as unknown;
    if (!Array.isArray(data)) return [];
    return (data as DevArticleRaw[])
      .filter((a) => Boolean(a.published_at))
      .map(mapSummary);
  } catch {
    return [];
  }
}

export const fetchDevPosts = fetchDevList;

async function fetchDevArticleById(id: number): Promise<DevArticleDetail | null> {
  try {
    const response = await fetch(`${DEV_API}/articles/${id}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;
    const raw = (await response.json()) as DevArticleRaw;
    const summary = mapSummary(raw);
    return {
      ...summary,
      html: raw.body_html ?? "",
      canonicalUrl: raw.canonical_url || raw.url,
      authorName: raw.user?.name ?? "Md Anas Sabah",
      authorUsername: raw.user?.username ?? getUsername(),
      authorAvatar: raw.user?.profile_image_90 || raw.user?.profile_image,
    };
  } catch {
    return null;
  }
}

export const fetchDevArticle = fetchDevArticleById;
