# To-do list web app: design

Date: 2026-12-17
Source: "Warm Up Exercise" brief (live URL, repo, README, test account).

## Intent
Build, secure and ship a small multi-user to-do app to a public HTTPS URL. Judges score correctness, security, deployment and usability, not feature count.

## Goals
- All required features from the brief work on the live URL: auth (sign up, log in/out, persistent session, protected routes, clear errors), lists (create, rename, delete with confirmation, own lists only), items (add, edit, done/undone with visible difference, delete, open count per list), server-side data, strict per-user isolation.
- Responsive (phone and desktop). First-time user needs no instructions.
- Another developer can run it locally from the README.

## Non-goals / anti-goals
- No feature creep before every required feature works on the live URL.
- No custom crypto or hand-rolled password storage.
- No secrets in the repo.

## Constraints
- Public HTTPS hosting, up through judging.
- Deliverables: live URL, repo, README (what, stack and hosting, local run, known issues), test account with a list and mixed done/open items.

## Approaches considered
1. **Next.js + Supabase (Postgres + Auth + RLS) on Vercel** (chosen). Isolation enforced in the database by Row Level Security, so URL or API tampering cannot cross users. Passwords hashed by Supabase. Least security code to write.
2. Next.js + own auth (bcrypt/argon2, cookie sessions) + hosted Postgres. More control, more security surface to get wrong, more time.
3. Next.js + SQLite. Rejected: SQLite does not persist on Vercel.

## Design (my calls, stated for correction)
- Stack: Next.js (App Router, TypeScript), Tailwind CSS, `@supabase/ssr` + `@supabase/supabase-js`. Hosting: Vercel (app) + Supabase free tier (DB/Auth).
- Schema: `lists(id uuid pk, user_id uuid fk auth.users default auth.uid(), name text not null, created_at)`; `items(id uuid pk, list_id uuid fk lists on delete cascade, user_id uuid default auth.uid(), text text not null, done bool default false, created_at)`. RLS on both tables: `user_id = auth.uid()` for select/insert/update/delete. Items insert policy also checks the list belongs to the user.
- Open count per list: query items with `done = false` grouped by list.
- Routes: `/login`, `/signup`, `/` (lists), `/lists/[id]` (items). The proxy (formerly middleware) refreshes the session and redirects signed-out visitors to `/login`. Unknown or foreign list id returns 404 (RLS returns no row).
- Auth errors: empty fields, wrong credentials, duplicate account shown inline. Email confirmation turned off in Supabase so sign-up logs in immediately (judges can use the app at once); noted in README.
- UI: struck-through, dimmed done items moved to the bottom; delete list uses a confirm dialog; mobile-first layout; dark mode via `prefers-color-scheme`.
- Stretch, only after required features are verified live, in this order: All/Open/Done filter and clear completed, due dates with overdue highlight, GitHub Actions CI (lint + typecheck + tests), keyboard/ARIA labels.
- Secrets: `.env.local` (gitignored) holds `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`; `.env.example` committed. The anon key is public by design; RLS is the protection. Never use the service-role key in the app.
- Tests: a small RLS/isolation check against the real project with two users, plus unit tests for pure helpers. Seed script creates the judge test account.

## Left to the builder
Exact component structure, styling details, migration file layout (`supabase/migrations/`), and README wording.

## Team and workflow
Five contributors work through pull requests into a public GitHub repo: lead owns foundation, deploy and `main`; one person each for auth, lists, items, and docs/theme. `main` is protected (PR, one review, CI green). Details, file ownership and phases are in the plan's "Team Workflow" section. Public repo means no secrets in git; the service-role key stays with the lead.

## Needed from the user
Supabase project URL and anon key (put in `.env.local`, not pasted in chat), the project's SQL applied (migration file provided), and later Vercel and GitHub repo hookup.
