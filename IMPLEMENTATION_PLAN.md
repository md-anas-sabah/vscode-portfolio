# Implementation Plan & Build Log

This document records the architecture decisions taken when replacing the legacy Next.js 12 (Pages Router) portfolio with the current Next.js 16 App Router build.

---

## 1. Goals & constraints

- Production-ready, fully functional portfolio for Md Anas Sabah covering all specified routes and features.
- **No fabricated content**: no fake achievements, testimonials, guestbook entries, analytics, books, favourites, music or hobbies. Anything unverified stays hidden or shows an honest empty/unconfigured state.
- Secrets never reach the browser; the service-role key and SMTP credentials are server-only.
- Email over **SMTP via Nodemailer** (no Resend dependency).
- Must pass `pnpm typecheck`, `pnpm lint` and `pnpm build`.
- No git push; work remains in the working tree.

## 2. Legacy removal

Deleted the old pages-router implementation (`pages/`, `components/`, `styles/`, `next.config.js`, `package-lock.json`, old `.env*` examples, old public images) while keeping `.github/`. Old files remain available in git history.

## 3. Stack decisions

| Decision | Rationale |
| --- | --- |
| Next.js 16 App Router + React 19 | Required modern baseline; server components for data-heavy sections, client components only where interactivity is needed. |
| `proxy.ts` instead of `middleware.ts` | Next 16 renamed convention. |
| Tailwind CSS v4 (`@theme` tokens in `globals.css`) | CSS-first config, no `tailwind.config`. |
| Geist via `geist` package | Self-hosted variable fonts exposed as `--font-geist-sans` / `--font-geist-mono`. |
| Motion (`motion/react`) | Reveal animations, layout transitions, reduced-motion aware. |
| Supabase (`@supabase/ssr` + `@supabase/supabase-js`) | Auth (GitHub/Google OAuth), Postgres with RLS, analytics storage, guestbook, contact persistence. |
| Service-role access inside API routes | All guestbook/analytics/contact/admin DB operations run server-side behind explicit Zod validation + auth/ownership checks; RLS remains as defence in depth if the publishable key is ever used directly. |
| DEV Community public API + local MDX | Zero-cost blog aggregation; local MDX takes precedence. HTML from DEV sanitised with `sanitize-html`. |
| First-party analytics | Avoids third-party scripts and PII; random httpOnly cookie, bot filtering, aggregate-only RPC. |
| Nodemailer SMTP | Uses the existing SMTP credentials; returns a clear 503 + direct email fallback when unconfigured. |
| TypeScript 6.0.x | `typescript-eslint` bundled with `eslint-config-next` 16 does not support the TypeScript 7 API yet. |

## 4. Design system

- Accent teal `#0b7285` (light) / `#46c8be` (dark); backgrounds `#f6f6f3` / `#0b0d0f`.
- Dot-grid page background, `.surface-card` containers, 800px `.container-page` reading width.
- Custom prose styles for MDX including `rehype-pretty-code` dual-theme rules, highlighted lines, and `.code-copy-btn`.
- Reusable primitives: Button, Badge, Input/Textarea/Label/Skeleton, Dialog, DropdownMenu, Tooltip, SectionHeading, PageHeader, EmptyState, CopyButton, TechIcon, Reveal, BackToTop, Wordmark.

## 5. Data & content model

- `src/config/site.ts` — single source of truth for identity, links (only supplied socials), availability, resume path, navigation.
- `src/data/experiences.ts` — Connie AI, MARQAIT, Growhut with full detail for `/work/[slug]`.
- `src/data/projects.ts` — published case studies (Dev Finder, Walk Wardrobe, The Wild Oasis, Worldwise, Wordle) plus draft entries hidden until verified.
- `src/data/education.ts` — education + empty `offTheClock` list.
- `src/data/achievements.ts`, `technologies.ts`, `tech-icons.ts`, `banners.ts`.
- Empty-by-design configs: `books.ts`, `favourites.ts`, `playlist.ts`, `quotes.ts` — typed with commented examples.
- `src/content/blog/building-this-portfolio-notes.mdx` — one original local post so the MDX pipeline is exercised in production builds.

## 6. Security model

- Supabase migration `0001_init.sql` creates: `profiles`, `guestbook_entries`, `guestbook_likes`, `contact_messages`, `analytics_events`, `portfolio_admins`.
- `updated_at` triggers; `handle_new_user` trigger creating profile rows; `is_portfolio_admin()` security-definer helper for policies.
- RLS enabled on every table:
  - Public can read approved, non-hidden guestbook entries and likes on them.
  - Authenticated users can insert/update/delete their own entries and likes, but cannot pin/hide/approve their own entries.
  - Profiles readable/updatable by owner (and admins).
  - `contact_messages` and `analytics_events` have **no** anon/authenticated policies — service role only.
  - `portfolio_admins` readable by self only.
- Admin membership = email in `ADMIN_EMAILS` **or** row in `portfolio_admins`.
- `/auth/callback` validates `next` is a same-origin path before redirecting (prevents open redirects).
- Contact form and guestbook posts are rate limited in-memory per IP; contact form also has a honeypot field.

## 7. Build sequence (completed)

1. Root configs (`package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `.gitignore`, `.env.example`).
2. Assets copied/prepared under `public/` (avatar photo + illustration, banners, project covers, resume PDF) and `src/app/icon.svg`.
3. Types, data modules and libraries (`supabase/*`, `admin`, `rate-limit`, `github`, `devto`, `blog`, `blog-content`, `analytics/summary`, `contact-mail`, `terminal/engine`, `guestbook`).
4. Global CSS and UI primitives.
5. Providers, header, footer, command palette, terminal, Mittu pet, analytics tracker.
6. Homepage sections and API routes.
7. Content pages: about, work (+ detail), projects (+ detail), resume, books, favourites.
8. Blog list + article renderer, TOC, enhancer, share, MDX post.
9. Guestbook client + page; admin sign-in page, dashboard, admin contact GET endpoint.
10. SEO files: sitemap, robots, manifest, OG image; 404/error/loading.
11. Supabase migration.
12. Verification pass:
    - Fixed Lucide 1.93 removal of brand icons by using original `GitHubIcon`/`LinkedInIcon` components.
    - Downgraded TypeScript 7 → 6.0.3 so ESLint/typescript-eslint runs.
    - Replaced setState-in-effect hydration patterns with `useSyncExternalStore` helpers (`useMounted`, `useIsMac`), derived state and documented targeted disables for client-only storage hydration.
    - Fixed `ImageResponse` flex requirement in the OG image.
    - `pnpm typecheck` ✅, `pnpm lint` ✅, `pnpm build` ✅ (26 routes generated, blog/projects/work detail pages statically generated).
13. Documentation (README, FEATURES, IMPLEMENTATION_PLAN, MANUAL_SETUP).

## 8. Known limitations / deliberate gaps

- No real Supabase, SMTP or GitHub token is configured in the repo; features degrade honestly and require the steps in `MANUAL_SETUP.md`.
- Draft projects stay hidden until the owner verifies their details and removes `draft: true`.
- Books, favourites, playlist, off-the-clock items and quotes remain empty until real content is supplied.
- Connie AI's current-role flag (`currentRoleConfirmed: true` in `src/config/site.ts`) should be confirmed by the owner.
- DEV article HTML renders without syntax highlighting (DEV's markup is preserved after sanitisation); local MDX posts get Shiki highlighting.
- Rate limiting is per-instance in memory; for multi-instance aggressive protection, put a shared store or edge rate limiter in front (adequate for a personal site).
