# Manual Setup Guide

Everything in this portfolio runs without external services, but the guestbook, admin, analytics, contact email and GitHub heatmap need a few one-time steps. Follow them in order.

---

## 0. Prerequisites

- Node.js 22+ (Supabase JS warns on Node 20 and below)
- pnpm 10 (`corepack enable` if needed)
- A Supabase account (free tier is enough)
- The SMTP credentials you already have (host, port, user, password)
- Optional: a GitHub personal access token for the contribution heatmap

Copy the env template:

```bash
cp .env.example .env.local
```

Never commit `.env.local` (already git-ignored). Only `NEXT_PUBLIC_*` variables are exposed to the browser.

---

## 1. Confirm Connie AI's current status

Open `src/config/site.ts` and check:

- `currentRoleConfirmed: true` — set this only if Connie AI is **currently** your role. If not, set it to `false` and update `availability`.
- Update any changed links, resume, or personal details in the same file.

---

## 2. Create the Supabase project & run migrations

1. Create a new project at <https://supabase.com/dashboard>.
2. Open **SQL Editor**, create a new query, and paste the full contents of:
   `supabase/migrations/0001_init.sql`
   Run it. (Or, with the Supabase CLI linked: `supabase db push`.)
   This creates the tables, indexes, triggers, RLS policies, admin helper and the `portfolio_analytics_summary` RPC.
3. Go to **Project Settings → API** (or **Connect**) and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable / anon key → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - Secret / service-role key → `SUPABASE_SECRET_KEY` (**server-only — never prefix with `NEXT_PUBLIC_`**)

> The legacy `anon` / `service_role` JWT keys also work if your project still shows those names.

### Verify the migration

In the SQL editor run:

```sql
select public.is_portfolio_admin();
select public.portfolio_analytics_summary(7);
```

Both should return without errors.

---

## 3. Enable GitHub and Google OAuth

In **Supabase Dashboard → Authentication → Providers**:

### GitHub

1. Create a GitHub OAuth App: **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Homepage URL: `https://<your-domain>`
3. Authorization callback URL: `https://<your-supabase-project>.supabase.co/auth/v1/callback`
4. Copy the Client ID and generate a Client Secret.
5. Enable **GitHub** in Supabase Auth providers and paste both values.

### Google

1. Create OAuth credentials in **Google Cloud Console → APIs & Services → Credentials → OAuth client ID** (Web application).
2. Authorized redirect URI: `https://<your-supabase-project>.supabase.co/auth/v1/callback`
3. Enable **Google** in Supabase Auth providers and paste the Client ID and Secret.

### Redirect URLs (important)

In **Supabase → Authentication → URL Configuration**:

- **Site URL**: `https://<your-domain>`
- **Redirect URLs** — add both production and local:
  - `https://<your-domain>/auth/callback`
  - `http://localhost:3000/auth/callback`

The app always redirects to `/auth/callback?next=/guestbook` (or `/admin`). Supabase appends the user's permission to the callback URL before sending them back.

Local development: use `http://localhost:3000` as the Site URL temporarily, or add the localhost redirect URLs alongside production ones. For GitHub/Google OAuth apps, set the homepage to your local URL or a real domain (some providers reject `localhost` as homepage — the Supabase callback URL is what matters).

---

## 4. Configure admin access

1. Set `ADMIN_EMAILS` in `.env.local` to a comma-separated list of admin emails. The email **must match** the email on the GitHub/Google account you sign in with:
   ```env
   ADMIN_EMAILS=mdanassabah@gmail.com
   ```
2. Optional: add more admins without redeploying by inserting their Supabase auth user id:
   ```sql
   insert into public.portfolio_admins (user_id, email, note)
   values ('<auth-user-uuid>', 'someone@example.com', 'co-admin')
   on conflict (user_id) do nothing;
   ```
   Find the UUID under **Authentication → Users** after they have signed in once.
3. Sign in at `/admin`. If the account is not recognised, sign out and back in after updating the environment variable.

Restart `pnpm dev` / redeploy after changing environment variables.

---

## 5. Contact form email (SMTP / Nodemailer)

Fill in:

```env
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false           # true for port 465, false for 587/STARTTLS
SMTP_USER=your-smtp-username
SMTP_PASSWORD=your-smtp-password
SMTP_FROM="Md Anas Sabah <mdanassabah@gmail.com>"
CONTACT_EMAIL=mdanassabah@gmail.com
```

- `SMTP_FROM` should be an address the SMTP provider allows you to send from; it falls back to `SMTP_USER`.
- `CONTACT_EMAIL` is where submissions are delivered.
- If SMTP is not configured, `POST /api/contact` returns `503` with a `mailto:` fallback, and the form shows the site owner's email address instead.
- Every valid submission is also stored in `contact_messages` when Supabase is configured, and appears under **Admin → Messages**.

Gmail note: regular Gmail passwords usually fail for SMTP; use a Google **App Password** (requires 2-Step Verification) or a transactional provider (Resend SMTP, Postmark, Mailgun, SES, Brevo, etc.). Use port `587` with `SMTP_SECURE=false` or `465` with `SMTP_SECURE=true`.

---

## 6. GitHub contribution heatmap

```env
GITHUB_USERNAME=md-anas-sabah
GITHUB_TOKEN=ghp_...
```

- Create a **classic** personal access token with the `read:user` scope (GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)). A fine-grained token with read access to the user also works in most cases.
- The token is server-only and only used for the GitHub GraphQL API; results are cached for 1 hour.
- Without a token, the homepage shows an honest "GitHub activity isn't configured" state instead of failing.

---

## 7. Analytics

No extra setup is needed beyond the Supabase variables and running the migration.

- A random `anas_vid` httpOnly cookie is set on the first tracked page view.
- Bot user agents and `/admin`, `/api`, `/auth` routes are excluded.
- Raw events live in `analytics_events` (service-role only via RLS).
- Public insights on the homepage call `/api/analytics/summary`, which uses `public.portfolio_analytics_summary(p_days)` and returns only aggregates.
- An optional JavaScript fallback runs if the RPC is unavailable (e.g. you haven't applied the migration). For production, apply the migration.

To reset analytics, truncate the table in the SQL editor:

```sql
truncate table public.analytics_events;
```

---

## 8. Blog

- DEV Community posts are fetched automatically from `DEV_TO_USERNAME` (default `mdanassabah`). No API key is needed.
- To add a local post, create `src/content/blog/my-post.mdx`:

```mdx
---
title: "My post title"
description: "One-sentence summary used in cards and SEO."
date: "2026-12-16"
tags: ["nextjs", "engineering"]
draft: false
# coverImage: "/images/blog/my-cover.jpg"   # optional
---

## First heading

Your content…
```

- Local posts override DEV posts with the same slug.
- `draft: true` hides a local post from lists, sitemap and static params.
- Headings `##` and `###` automatically populate the table of contents.
- Code fences support Shiki highlighting with `` ```ts title="file.ts" `` style metadata.

---

## 9. Adding personal content (currently honest empty states)

### Books — `src/data/books.ts`

Add entries following the `Book` type (check the commented example in the file). Grouped automatically into Reading / Read / Want to read.

### Favourites (movies & series) — `src/data/favourites.ts`

Add entries with `kind: "movie" | "series"`, optional poster in `public/images/...` and optional link.

### Music playlist — `src/data/playlist.ts`

Add tracks with `audioSrc` pointing to an audio file in `public/` (only use audio you have rights to). The player supports play/pause, seeking, volume, mute and next/previous. Until tracks exist, the homepage shows a configuration checklist.

### Off-the-clock hobbies — `src/data/education.ts` → `offTheClock`

Add `{ id, label, image, alt, caption? }` items and put the images in `public/images/off-the-clock/`. The `/about` page renders the interactive hover/focus gallery.

### Quotes — `src/data/quotes.ts`

Add `{ text, author?, source? }` entries; the homepage quote rotator will activate.

---

## 10. Reviewing draft projects

`src/data/projects.ts` contains full draft entries (`draft: true`) for Connie CRM, MCP Connect, MARQAIT Automation, Brainscale, Huddle X and Async Task Runner. They are excluded from every public surface.

Before publishing one:

1. Verify every claim, metric, link and screenshot.
2. Add a real cover image to `public/images/projects/` and update `cover`/`coverAlt` (draft entries currently reference a placeholder path).
3. Remove `draft: true` (or set it to `false`).
4. Run `pnpm build` and confirm the project appears on `/projects`, in the sitemap and on the homepage.

---

## 11. Deployment checklist (Vercel)

1. Push the repository to GitHub (only when you are ready — nothing is pushed automatically).
2. Import it into Vercel.
3. Add **all** environment variables from `.env.example` under Project Settings → Environment Variables (Production + Preview as needed).
4. Set `NEXT_PUBLIC_SITE_URL` to your live domain.
5. Deploy.
6. Add the production `/auth/callback` URL to Supabase Auth redirect URLs (step 3).
7. Visit `/admin`, sign in with an admin account, and confirm:
   - Overview loads counts (messages, guestbook, analytics).
   - Messages tab lists contact form submissions.
   - Guestbook tab can hide/pin/approve/delete.
8. Test the contact form end-to-end and confirm the email arrives.
9. Optionally run Lighthouse / check `/sitemap.xml`, `/robots.txt`, `/opengraph-image`.

---

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| Guestbook says "isn't connected yet" | `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` missing or Supabase env not restarted/redeployed. |
| OAuth redirects to `localhost` in production | Add `https://<domain>/auth/callback` to Supabase Redirect URLs and set the Site URL. |
| OAuth completes but `/admin` says not an admin | The sign-in email doesn't match `ADMIN_EMAILS` (check for case/alias differences) and no `portfolio_admins` row exists. Sign out and in again after fixing. |
| Contact form returns 503 | SMTP variables missing/incomplete — the UI shows a direct email fallback. |
| Contact form returns 500 | Check SMTP host/port/credentials and provider "from" restrictions. |
| GitHub heatmap shows unavailable | GitHub's public contribution calendar couldn't be read; set `GITHUB_TOKEN` with `read:user` as a reliable fallback. |
| `pnpm lint` crashes mentioning TS 7 | Ensure `typescript` is `6.0.x` in `package.json` (installed by default). |
| Analytics shows zero after migration | Confirm the `/api/analytics` route is reachable and you are not testing with a bot UA or blocked path; check RLS/migration ran fully. |
