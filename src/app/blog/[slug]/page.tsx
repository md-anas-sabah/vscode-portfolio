import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  ExternalLink,
  PenLine,
  Rss,
} from "lucide-react";
import { ArticleEnhancer } from "@/components/blog/article-enhancer";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { ShareButton } from "@/components/blog/share-button";
import { Badge } from "@/components/ui/badge";
import { getAdjacentPosts, getLocalPosts, getResolvedPost } from "@/lib/blog";
import { extractHeadingsFromMarkdown, sanitizeAndAnnotateDevHtml } from "@/lib/blog-content";
import { absoluteUrl, formatDate } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { BlogHeading } from "@/types";

export const revalidate = 1800;

interface BlogPostProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const local = await getLocalPosts();
    return local.map((post) => ({ slug: post.summary.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getResolvedPost(slug);
  if (!post) return { title: "Article not found" };

  const { summary } = post;
  const isLocal = post.kind === "local";
  const canonical = isLocal ? `/blog/${summary.slug}` : post.canonicalUrl;
  const url = isLocal ? `/blog/${summary.slug}` : summary.url;

  return {
    title: summary.title,
    description: summary.description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url,
      title: summary.title,
      description: summary.description,
      publishedTime: summary.publishedAt,
      tags: summary.tags,
      images: summary.coverImage ? [{ url: summary.coverImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: summary.title,
      description: summary.description,
      images: summary.coverImage ? [summary.coverImage] : undefined,
    },
  };
}

function CodeWindowFigure({
  children,
  className,
  ...rest
}: ComponentProps<"figure">) {
  const items = Children.toArray(children);
  let title: string | null = null;
  let language = "";
  const content: ReactNode[] = [];

  for (const child of items) {
    if (isValidElement(child)) {
      const props = child.props as Record<string, unknown>;
      if (props["data-rehype-pretty-code-title"] !== undefined) {
        const raw = props.children;
        title = typeof raw === "string" ? raw : Array.isArray(raw) ? raw.join("") : null;
        continue;
      }
      if (child.type === "pre") {
        if (typeof props["data-language"] === "string") language = props["data-language"];
        if (!language) {
          const code = Children.toArray(props.children as ReactNode).find(isValidElement);
          const codeProps = code?.props as Record<string, unknown> | undefined;
          if (typeof codeProps?.["data-language"] === "string") {
            language = codeProps["data-language"];
          }
        }
      }
    }
    content.push(child);
  }

  const isPrettyCode =
    (rest as Record<string, unknown>)["data-rehype-pretty-code-figure"] !== undefined ||
    Boolean(language);

  if (!isPrettyCode) {
    return (
      <figure className={className} {...rest}>
        {children}
      </figure>
    );
  }

  return (
    <figure
      className={["code-window", className].filter(Boolean).join(" ")}
      {...rest}
    >
      <div className="code-window-bar">
        <span className="code-window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="code-window-title">{title || language || "code"}</span>
        {title && language && <span className="code-window-lang">{language}</span>}
      </div>
      {content}
    </figure>
  );
}

const mdxComponents = {
  figure: CodeWindowFigure,
  a: ({
    href,
    children,
    ...rest
  }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const external = typeof href === "string" && /^https?:\/\//i.test(href);
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...rest}
      >
        {children}
      </a>
    );
  },
};

const prettyCodeOptions = {
  theme: {
    light: "github-light",
    dark: "github-dark",
  },
  keepBackground: false,
  defaultLang: "plaintext",
};

export default async function BlogPostPage({ params }: BlogPostProps) {
  const { slug } = await params;
  const post = await getResolvedPost(slug);
  if (!post) notFound();

  const { summary } = post;
  const adjacent = await getAdjacentPosts(slug);

  let headings: BlogHeading[] = [];
  let devHtml: string | null = null;

  if (post.kind === "local") {
    headings = extractHeadingsFromMarkdown(post.content);
  } else {
    const annotated = sanitizeAndAnnotateDevHtml(post.html);
    headings = annotated.headings;
    devHtml = annotated.html;
  }

  const local = post.kind === "local";
  const shareUrl = local
    ? absoluteUrl(`/blog/${summary.slug}`)
    : post.canonicalUrl || summary.url;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: summary.title,
    description: summary.description,
    datePublished: summary.publishedAt,
    dateModified: summary.publishedAt,
    image: summary.coverImage ? [summary.coverImage] : undefined,
    url: shareUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    keywords: summary.tags.join(", "),
    timeRequired: `PT${summary.readingTime}M`,
  };

  return (
    <div className="container-page pb-16 pt-8">
      <script
        type="application/ld+json"
        // JSON.stringify escapes the object we built from trusted post metadata.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-1.5 rounded-md font-mono text-[11.5px] text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-3.5" />
        All articles
      </Link>

      <header className="mb-7">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[11px] text-muted-foreground">
          <time dateTime={summary.publishedAt}>{formatDate(summary.publishedAt)}</time>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock3 className="size-3" />
            {summary.readingTime} min read
          </span>
          {local ? (
            <Badge variant="default">
              <PenLine className="size-2.5" /> Local note
            </Badge>
          ) : (
            <Badge variant="outline">
              <Rss className="size-2.5" /> DEV Community
            </Badge>
          )}
        </div>

        <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-tight text-foreground sm:text-[32px]">
          {summary.title}
        </h1>
        {summary.description && (
          <p className="mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-muted-foreground">
            {summary.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <ShareButton url={shareUrl} title={summary.title} />
          {!local && (
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Originally published on DEV <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      </header>

      {summary.coverImage && (
        <div className="mb-7 overflow-hidden rounded-xl border border-border bg-surface-muted">
          {local ? (
            <div className="relative aspect-[16/8] w-full">
              <Image
                src={summary.coverImage}
                alt=""
                fill
                priority
                sizes="(max-width: 800px) 100vw, 760px"
                className="object-cover"
              />
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={summary.coverImage}
              alt=""
              loading="eager"
              referrerPolicy="no-referrer"
              className="aspect-[16/8] w-full object-cover"
            />
          )}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_210px]">
        <div className="min-w-0">
          <TableOfContents headings={headings} variant="mobile" />

          <article>
            <ArticleEnhancer key={slug}>
              {local && post.kind === "local" ? (
                <MDXRemote
                  source={post.content}
                  components={mdxComponents}
                  options={{
                    mdxOptions: {
                      remarkPlugins: [remarkGfm],
                      rehypePlugins: [
                        rehypeSlug,
                        [rehypePrettyCode, prettyCodeOptions],
                      ],
                    },
                  }}
                />
              ) : (
                <div dangerouslySetInnerHTML={{ __html: devHtml ?? "" }} />
              )}
            </ArticleEnhancer>
          </article>

          {summary.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-1.5 border-t border-border pt-5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                Tags
              </span>
              {summary.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${encodeURIComponent(tag)}`}
                  className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground transition-colors hover:bg-accent-soft hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Author card */}
          <div className="surface-card mt-6 flex items-start gap-3.5 p-4">
            <span className="relative size-11 shrink-0 overflow-hidden rounded-xl border border-border">
              <Image
                src={siteConfig.avatar.illustrated}
                alt=""
                fill
                quality={95}
                sizes="88px"
                className="object-cover"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-foreground">Written by {siteConfig.name}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                {siteConfig.shortIntro}
              </p>
              <Link
                href="/about"
                className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-strong"
              >
                More about me <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>

          {/* Prev / next */}
          {(adjacent.previous || adjacent.next) && (
            <nav
              aria-label="More articles"
              className="mt-6 grid gap-3 sm:grid-cols-2"
            >
              {adjacent.previous ? (
                <Link
                  href={`/blog/${adjacent.previous.slug}`}
                  className="surface-card group p-3.5 transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    <ArrowLeft className="size-3" /> Previous
                  </span>
                  <span className="mt-1.5 block text-[13px] font-medium leading-snug text-foreground group-hover:text-accent">
                    {adjacent.previous.title}
                  </span>
                </Link>
              ) : (
                <span aria-hidden />
              )}
              {adjacent.next && (
                <Link
                  href={`/blog/${adjacent.next.slug}`}
                  className="surface-card group p-3.5 text-right transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                    Next <ArrowRight className="size-3" />
                  </span>
                  <span className="mt-1.5 block text-[13px] font-medium leading-snug text-foreground group-hover:text-accent">
                    {adjacent.next.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* Desktop TOC column (rendered via the placeholder above on mobile; sticky column here) */}
        <aside className="hidden lg:block">
          <TableOfContents headings={headings} variant="desktop" />
        </aside>
      </div>
    </div>
  );
}
