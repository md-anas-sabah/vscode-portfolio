import "server-only";

import sanitizeHtml from "sanitize-html";
import type { BlogHeading } from "@/types";

/** GitHub-flavoury slug used for heading anchors (matches rehype-slug closely). */
export function slugifyHeading(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function dedupeSlug(base: string, seen: Map<string, number>): string {
  const slug = base || "section";
  const count = seen.get(slug) ?? 0;
  seen.set(slug, count + 1);
  return count === 0 ? slug : `${slug}-${count}`;
}

function decodeEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCodePoint(parseInt(code, 16)));
}

/** Extracts h2/h3 headings from raw MDX (ignoring fenced code blocks). */
export function extractHeadingsFromMarkdown(markdown: string): BlogHeading[] {
  const headings: BlogHeading[] = [];
  const seen = new Map<string, number>();
  let inFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const level = match[1]!.length === 2 ? 2 : 3;
    const text = decodeEntities(match[2]!.replace(/[`*_]/g, "")).trim();
    const id = dedupeSlug(slugifyHeading(match[2]!), seen);
    headings.push({ id, text, level });
  }
  return headings;
}

/** Heuristic: strips formatting but keeps entities for offline word counting. */
export function markdownWordCount(markdown: string): number {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*`_[\]()-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "hr", "blockquote", "pre", "code", "span", "div",
    "strong", "b", "em", "i", "u", "s", "del", "mark", "sup", "sub", "kbd",
    "ul", "ol", "li", "dl", "dt", "dd",
    "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    "details", "summary",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel", "name"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    code: ["class"],
    pre: ["class", "style"],
    span: ["class", "style"],
    div: ["class"],
    h1: ["id"], h2: ["id"], h3: ["id"], h4: ["id"], h5: ["id"], h6: ["id"],
    th: ["align", "colspan", "rowspan"],
    td: ["align", "colspan", "rowspan"],
    li: ["class"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: external
          ? { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" }
          : attribs,
      };
    },
    img: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, loading: "lazy" },
    }),
  },
  nonTextTags: ["script", "style", "textarea", "option", "noscript", "iframe"],
};

/**
 * Sanitises untrusted DEV Community HTML and adds stable heading ids for the
 * table of contents. Returns the cleaned HTML plus extracted headings.
 */
export function sanitizeAndAnnotateDevHtml(raw: string): {
  html: string;
  headings: BlogHeading[];
} {
  const clean = sanitizeHtml(raw, SANITIZE_OPTIONS);
  const headings: BlogHeading[] = [];
  const seen = new Map<string, number>();

  const html = clean.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (full, levelRaw: string, attrs: string, inner: string) => {
      const level = levelRaw === "2" ? 2 : 3;
      const text = decodeEntities(inner.replace(/<[^>]+>/g, "")).trim();
      if (!text) return full;
      const existingId = /\bid=["']([^"']+)["']/i.exec(attrs)?.[1];
      const id = existingId ?? dedupeSlug(slugifyHeading(text), seen);
      if (!existingId) seen.set(slugifyHeading(text) || "section", (seen.get(slugifyHeading(text) || "section") ?? 1));
      headings.push({ id, text, level });
      if (existingId) return full;
      return `<h${levelRaw}${attrs} id="${id}">${inner}</h${levelRaw}>`;
    },
  );

  // DEV Community code blocks ship as Prism-highlighted inline spans inside a
  // bare <pre>. Wrap each one in the same macOS-style window used by local MDX
  // code blocks so every article renders code consistently.
  const withCodeWindows = html.replace(
    /<pre class="highlight ([^"]+)">\s*<code>([\s\S]*?)<\/code>\s*<\/pre>/g,
    (_full, languageClass: string, code: string) => {
      const language = languageClass.trim().split(/\s+/)[0] || "code";
      const safeLanguage = language.replace(/[^a-z0-9+#-]/gi, "");
      return `<figure class="code-window" data-rehype-pretty-code-figure="">
  <div class="code-window-bar">
    <span class="code-window-dots" aria-hidden="true"><span></span><span></span><span></span></span>
    <span class="code-window-title">${safeLanguage}</span>
  </div>
  <pre class="highlight ${languageClass}"><code>${code}</code></pre>
</figure>`;
    },
  );

  return { html: withCodeWindows, headings };
}
