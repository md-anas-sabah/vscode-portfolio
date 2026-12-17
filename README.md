# Md Anas Sabah — Portfolio

A production-ready personal portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Motion**, **Supabase** and **MDX**.

Live (fallback domain): <https://anassabahportfolio.vercel.app>

---

## Highlights

- **Editorial, developer-focused design** — light/dark/system themes with animated theme transitions, dot-grid background, Geist Sans + Geist Mono, teal accent, 800px reading column.
- **Homepage** — profile hero, rotating cover banners, live location clock, GitHub contribution heatmap + recent activity, featured projects, experience accordion, achievements, tech stack, music player, latest writing, guestbook preview, contact form and aggregate website insights.
- **Full content routes** — `/about`, `/work`, `/work/[slug]`, `/projects`, `/projects/[slug]`, `/resume`, `/blog`, `/blog/[slug]`, `/guestbook`, `/books`, `/favourites`, `/admin`, custom 404/error/loading states.
- **Blog** — local MDX files in `src/content/blog/` merged with posts from the DEV Community public API. Client-side search, tag filtering, pagination, sticky table of contents, reading time, code copy buttons, share links and prev/next navigation.
- **Guestbook** — GitHub/Google OAuth via Supabase Auth, 280-character notes, edit/delete your own notes, likes, pinned entries, admin moderation (pin/hide/approve/delete).
- **Command palette & terminal** — `⌘K` / `Ctrl+K` palette, `Alt+T` / `Ctrl+`` terminal with a virtual filesystem, `g`-prefix route shortcuts, keyboard-navigable UI.
- **Contact form** — React Hook Form + Zod validation, honeypot, IP rate limit, email delivery over SMTP via Nodemailer, optional persistence to Supabase.
- **First-party analytics** — privacy-friendly, cookie-based visitor counting with aggregate-only public summaries (no third-party scripts, no IP storage).
- **Admin dashboard** — protected `/admin` with contact inbox, guestbook moderation and analytics overview.
- **SEO** — metadata, Open Graph image, JSON-LD, sitemap, robots and web manifest.
- **Honest defaults** — sections without verified content show explicit empty/unconfigured states instead of fabricated data.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack, `proxy.ts`) |
| UI | React 19, Tailwind CSS v4, Geist fonts |
| Animation | Motion (`motion/react`) |
| Icons | Lucide + Simple Icons via `tech-icons.ts` |
| Database / Auth | Supabase (Postgres + Auth, `@supabase/ssr`) |
| Content | MDX (`next-mdx-remote`), gray-matter, remark-gfm, rehype-slug, rehype-pretty-code + Shiki, sanitize-html for DEV HTML |
| Forms | React Hook Form, Zod 4 |
| Email | Nodemailer (SMTP) |
| Charts | Recharts |
| UI primitives | Radix UI, cmdk, Sonner |
| Tooling | pnpm 10, TypeScript 6, ESLint 10 (`eslint-config-next`) |

> TypeScript is pinned to 6.0.x because `typescript-eslint` (used by `eslint-config-next`) does not yet support the TypeScript 7 API.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in what you need; everything degrades gracefully
pnpm dev
```

Open <http://localhost:3000>.

The site runs without any environment variables: blog falls back to local MDX, GitHub/analytics/guestbook/contact show honest unconfigured states, and admin is disabled.

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run `tsc --noEmit` |

## Environment variables

All variables are documented in `.env.example`. Only `NEXT_PUBLIC_*` values reach the browser.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical site URL (defaults to the Vercel fallback domain) |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public | Supabase publishable/anon key (browser OAuth only) |
| `SUPABASE_SECRET_KEY` | **server-only** | Supabase service-role key (API routes, admin) |
| `ADMIN_EMAILS` | **server-only** | Comma-separated bootstrap admin emails |
| `GITHUB_USERNAME` | server | GitHub login for the contribution heatmap (default `md-anas-sabah`) |
| `GITHUB_TOKEN` | **server-only** | Optional classic PAT with `read:user` for the GraphQL contributions API (public calendar fallback works without it) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | **server-only** | Outbound contact email |
| `CONTACT_EMAIL` | **server-only** | Recipient for contact form submissions |
| `DEV_TO_USERNAME` | server | DEV Community username (default `mdanassabah`) |

See [`MANUAL_SETUP.md`](./MANUAL_SETUP.md) for step-by-step instructions on Supabase, OAuth providers, SMTP, GitHub and content.

## Project structure

```
src/
├── app/                     # App Router routes, API handlers, metadata files
│   ├── api/                 # contact, analytics, guestbook, admin endpoints
│   ├── auth/callback/       # OAuth code exchange
│   ├── blog/[slug]/         # MDX + DEV article renderer
│   ├── projects/[slug]/     # Case studies
│   ├── work/[slug]/         # Experience details
│   ├── admin/               # Protected dashboard
│   └── ...                  # about, work, projects, resume, guestbook, books, favourites
├── components/              # Feature-grouped UI (homepage, blog, guestbook, admin, ...)
├── config/site.ts           # Name, links, roles, availability, resume, navigation
├── content/blog/            # Local MDX posts
├── data/                    # Experience, projects, education, technologies, content configs
├── hooks/                   # Theme transition, mounted/platform helpers
├── lib/                     # Supabase clients, blog, GitHub, analytics, mail, terminal engine
├── types/                   # Shared TypeScript types
└── proxy.ts                 # Security headers / request proxy
supabase/migrations/         # SQL schema, RLS policies, triggers, analytics RPC
public/                      # Resume PDF, avatars, banners, project images
```

## Content editing

- **Profile, roles, links, resume** → `src/config/site.ts`
- **Experience** → `src/data/experiences.ts`
- **Projects** → `src/data/projects.ts` (entries with `draft: true` are hidden everywhere)
- **Education & off-the-clock** → `src/data/education.ts`
- **Achievements** → `src/data/achievements.ts`
- **Tech stack** → `src/data/technologies.ts`
- **Books / favourites / playlist / quotes** → `src/data/*.ts` (empty by default by design)
- **Local blog posts** → `src/content/blog/*.mdx`

## Security & privacy

- Service-role key, SMTP credentials and `GITHUB_TOKEN` are only read in server code and never exposed.
- Row Level Security is enabled on every table; policies follow least privilege (see `supabase/migrations/0001_init.sql`).
- API routes validate input with Zod, enforce ownership/admin checks for guestbook mutations, rate limit guestbook posts and contact submissions, and use a honeypot field on the contact form.
- DEV Community HTML is sanitised with an allow-list before rendering.
- Analytics stores a random first-party cookie (`anas_vid`) — no IP addresses, no cross-site tracking, bots excluded, `/admin`, `/api` and `/auth` never recorded.
- Admin access is verified server-side on every request and every admin API call.
- `/admin`, `/api` and `/auth` are disallowed in `robots.txt`.

## Deployment (Vercel)

1. Import the repository in Vercel; the framework preset is detected automatically.
2. Add the environment variables from `.env.example` in **Project → Settings → Environment Variables**.
3. Set `NEXT_PUBLIC_SITE_URL` to your production domain.
4. Deploy, then add `https://<your-domain>/auth/callback` to the Supabase Auth redirect URLs (plus `http://localhost:3000/auth/callback` for local development).
5. Run the SQL migration against your Supabase project before enabling the guestbook/admin/analytics features.

## Documentation

- [`FEATURES.md`](./FEATURES.md) — feature-by-feature reference and configuration points
- [`IMPLEMENTATION_PLAN.md`](./IMPLEMENTATION_PLAN.md) — architecture decisions and build log
- [`MANUAL_SETUP.md`](./MANUAL_SETUP.md) — step-by-step external service setup

## License

Personal portfolio — content and branding belong to Md Anas Sabah. Code may be used as inspiration with attribution.
