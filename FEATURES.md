# Features

A route-by-route and capability-by-capability reference for this portfolio.

---

## Pages & routes

| Route | Description | Data source |
| --- | --- | --- |
| `/` | Homepage: hero, rotating banners, live clock, experience accordion, GitHub activity, featured projects, achievements, tech stack, music player, latest blog posts, guestbook preview, contact form, website insights | `src/config/site.ts`, `src/data/*`, `src/lib/*` |
| `/about` | Bio, quick facts, experience timeline, education, achievements, "Off the clock" section | `src/data/education.ts`, `experiences.ts`, `achievements.ts` |
| `/work` | All roles in an accordion, working principles, education, achievements | `src/data/experiences.ts` |
| `/work/[slug]` | Role detail: overview, responsibilities, selected achievements, engineering decisions, related case studies, next role | `src/data/experiences.ts` |
| `/projects` | Published project case studies grid | `src/data/projects.ts` (`draft: true` excluded) |
| `/projects/[slug]` | Full case study: overview, problem, motivation, implementation, features, architecture diagram, stack table, engineering decisions, screenshots, challenges/solutions, outcomes, future improvements, lessons learned | `src/data/projects.ts` |
| `/resume` | Embedded PDF viewer (desktop), download/open buttons, print button, mobile fallback, scannable text summary | `public/resume/`, `src/config/site.ts` |
| `/blog` | Article list with search, tag filters, per-page selector (10/20/50), pagination | Local MDX + DEV Community API |
| `/blog/[slug]` | Article renderer with TOC, code copy buttons, share links, tags, author card, prev/next, JSON-LD | Local MDX or sanitised DEV HTML |
| `/guestbook` | OAuth sign-in, compose, like, edit/delete own notes, admin moderation controls | Supabase |
| `/books` | Bookshelf grouped by status; honest empty state until books are added | `src/data/books.ts` |
| `/favourites` | Movies/series posters; honest empty state until favourites are added | `src/data/favourites.ts` |
| `/admin` | Protected dashboard: overview stats, contact messages inbox, guestbook moderation | Supabase + admin APIs |
| `/auth/callback` | OAuth code exchange → cookie session → safe same-origin redirect (`next`) | Supabase Auth |
| `not-found.tsx` | Custom 404 with helpful links | — |
| `error.tsx` | Global client error boundary with retry | — |
| `loading.tsx` | Route loading skeleton | — |

## API routes

| Endpoint | Methods | Notes |
| --- | --- | --- |
| `/api/contact` | `POST` | Zod validation, honeypot (`website`), 3 requests / 10 min / IP rate limit, sends SMTP email via Nodemailer, persists to `contact_messages` when Supabase admin is configured. Returns `503` with a direct email fallback when SMTP is not configured. |
| `/api/analytics` | `POST` | Records a `pageview` for non-bot visitors, sets the `anas_vid` cookie, ignores `/admin`, `/api`, `/auth` paths. Service-role insert only. |
| `/api/analytics/summary` | `GET` | Public aggregate-only summary (`?days=7` default, clamped 1–90). Uses the `portfolio_analytics_summary` RPC with a JS fallback. Cached. |
| `/api/guestbook` | `GET`, `POST` | `GET` lists approved + visible entries (pinned first). `GET ?all=1` requires an admin and includes hidden/unapproved entries. `POST` requires a signed-in user, validates a 2–280 char message, rate limited. |
| `/api/guestbook/[id]` | `PATCH`, `DELETE` | Owners can edit/delete their own notes. Admins can additionally set `isPinned`, `isHidden`, `isApproved`, or delete any note. Owners cannot promote their own flags. |
| `/api/guestbook/[id]/like` | `POST`, `DELETE` | Requires auth. Likes are unique per user/entry; duplicate likes are treated idempotently. |
| `/api/admin/overview` | `GET` | Admin-only counts + 30-day analytics summary. |
| `/api/admin/contact` | `GET`, `PATCH`, `DELETE` | Admin-only contact inbox: list, mark read/unread, delete. |

## Homepage sections

1. **Hero** — photo avatar with interaction, name, rotating role, short intro, availability badge, primary actions, live Patna clock and resume/social links.
2. **Cover banners** — auto-rotating crossfade with pause/play and reduced-motion support (`src/data/banners.ts`).
3. **Experience** — accordion of roles with company marks, highlights and tech icons, linking to `/work/[slug]`.
4. **GitHub activity** — 52-week contribution heatmap + recent activity from the GitHub GraphQL API; honest "not configured" state without a token; cached for 1 hour.
5. **Featured projects** — published case studies only.
6. **Achievements**, **Tech stack** (grouped, with brand icons), **Music player** (configuration checklist when no tracks exist), **Writing** (latest posts), **Guestbook preview**, **Contact**, **Website insights** (Recharts area chart + stat cards from the public aggregate API).

## Global experience

- **Theme** — light / dark / system via `next-themes`; animated theme transition using the View Transitions API when available and not reduced-motion.
- **Preferences** — optional sound effects, haptics and the Mittu pet toggle, persisted in `localStorage` under `anas-portfolio-preferences`.
- **Command palette** — `⌘K` / `Ctrl+K`: navigation, projects, social links, theme actions, sound/haptics/pet toggles.
- **Terminal** — `Alt+T` or `Ctrl+``: virtual filesystem, `help`, `ls`, `cd`, `cat`, `open`, `theme`, `clear`, `whoami`, etc. with tab completion and command history.
- **Keyboard shortcuts** — `g` followed by `h/a/w/p/r/b/g/k/f` for routes (ignored while typing in inputs).
- **Mittu** — pixel-art parrot companion that occasionally wanders; can be disabled in preferences.
- **Accessibility** — skip link, visible focus rings, semantic landmarks, ARIA labels on icon buttons, `prefers-reduced-motion` support, keyboard-dismissible overlays.

## Blog pipeline

- Local MDX in `src/content/blog/*.mdx` with frontmatter: `title`, `description`, `date`, `tags`, `draft`, optional `coverImage`.
- DEV Community posts fetched from `https://dev.to/api/articles?username=<DEV_TO_USERNAME>&per_page=100`; full article HTML fetched from `/articles/{id}` on demand.
- Local posts take precedence on slug collision.
- DEV HTML is sanitised with `sanitize-html` (allow-list of tags/attributes/schemes, external links forced to `target="_blank" rel="noopener noreferrer nofollow"`, images lazy-loaded).
- Local MDX rendered with `next-mdx-remote/rsc`, `remark-gfm`, `rehype-slug`, `rehype-pretty-code` (github-light / github-dark dual theme).
- All fetches degrade gracefully: if the DEV API fails at build or runtime, local posts still render.
- Reading time is computed from content length.

## Analytics model

- A random, httpOnly cookie `anas_vid` (1 year) identifies a browser.
- Bot user agents (`BOT_UA_PATTERN`), preview/health paths, and `/admin`, `/api`, `/auth` routes are excluded.
- Events are inserted server-side with the service-role key.
- The public summary endpoint returns only: daily views/visitors, current and previous window totals, and an all-time unique visitor count. Raw rows never leave the database.

## Content that is intentionally empty or unconfigured

These areas are wired up and typed, but ship without invented data:

- **Books** (`src/data/books.ts`) and **Favourites** (`src/data/favourites.ts`) — empty arrays → honest empty states.
- **Music playlist** (`src/data/playlist.ts`) — no tracks → player shows a configuration checklist instead of fake audio.
- **Off-the-clock hobbies** (`src/data/education.ts` → `offTheClock`) — empty → explanatory card.
- **Quotes** (`src/data/quotes.ts`) — empty → rotator hides/unconfigured state.
- **Draft projects** (`src/data/projects.ts` with `draft: true`: Connie CRM, MCP Connect, MARQAIT Automation, Brainscale, Huddle X, Async Task Runner) — excluded from `/projects`, sitemap and static params until verified and un-drafted.
- **GitHub heatmap**, **guestbook**, **contact email**, **analytics**, **admin** — each shows an honest unconfigured state until its environment variables/services are set up.

## SEO & metadata

- Root metadata with title template, description, Open Graph, Twitter card, `metadataBase`, canonical URLs.
- Static `opengraph-image.tsx` (1200×630 PNG generated at build time).
- `Person` JSON-LD in the root layout; `BlogPosting` JSON-LD on articles.
- `sitemap.ts` (static routes + work + published projects + blog posts), `robots.ts`, `manifest.ts`.
- `/admin` is `noindex` and dynamically rendered.
