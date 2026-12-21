# To-do app

A small team to-do web app: sign up, keep lists, and add, edit, complete and delete items. Each user only ever sees their own data.

**Live app:** https://todo-app-chi-lilac.vercel.app

## What's included

- **Accounts:** sign up, log in, log out; sessions persist and signed-out visitors are redirected to `/login`.
- **Lists:** create, rename and delete lists; deleting a list also deletes its items after confirmation. Each list card shows its number of open items.
- **Items:** add, edit text, mark done/not done, and delete. Open items appear first; done items move below a "Completed" heading, struck through and dimmed. Changes appear immediately and roll back if the server rejects them.
- **Empty states:** friendly messages for a new account, an empty list, and a fully completed list.
- **Accessibility basics:** labelled inputs, screen-reader announcements for item changes, 40px tap targets and keyboard-friendly editing.
- **Privacy:** Supabase Row Level Security (RLS) enforces that a user can only read and change their own lists and items.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, `src/proxy.ts` for route protection) |
| UI | React 19, Tailwind CSS 4, TypeScript |
| Backend | Supabase (Postgres + Auth), `supabase/migrations/0001_init.sql` |
| Hosting | Vercel |
| Tests | Vitest (unit + RLS integration) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Run locally

You need **Node.js 20.9 or newer** and npm.

1. Clone the repo:
   ```bash
   git clone https://github.com/Gakpey/todo-app.git
   cd todo-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a free [Supabase](https://supabase.com) project for yourself.
4. In the Supabase dashboard, open **SQL Editor**, paste the contents of `supabase/migrations/0001_init.sql` and run it. This creates the `lists` and `items` tables with Row Level Security.
5. Go to **Authentication → Sign In / Providers → Email** and turn **off** "Confirm email". Otherwise sign-up waits for an email confirmation and you cannot log in straight away.
6. Create your local environment file:
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and fill in the **Project URL** and the **publishable key** (formerly called the anon key) from **Project Settings → API Keys**. Never commit `.env.local`.
7. Start the app:
   ```bash
   npm run dev
   ```
8. Open http://localhost:3000, sign up, and create a list.

### Environment variables

| Variable | Where it goes | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` and Vercel | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local` and Vercel | The publishable key (formerly anon key). Public by design; RLS protects the data |
| `SUPABASE_SERVICE_ROLE_KEY` | Local only, optional | The secret key. Bypasses RLS; only needed for `tests/rls.test.ts`. **Never** add it to Vercel, a PR or a screenshot |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm test` | Run Vitest suites |

The RLS tests skip themselves unless `SUPABASE_SERVICE_ROLE_KEY` is set locally, so CI and most teammates see them as skipped.

## Testing and QA

- Automated: `npm test`, plus the checks in CI.
- Manual: follow [`docs/QA_CHECKLIST.md`](docs/QA_CHECKLIST.md), including the two-account cross-user security checks.
- If you find a security issue, report it **privately to the team lead** — don't post a working exploit in a public issue.

## Demo / judge account

Log in on the live app at https://todo-app-chi-lilac.vercel.app/login with this test account. It already has a "Groceries" list with a mix of done and open items.

| | |
|---|---|
| Email | `dev@test.com` |
| Password | `devistesting` |

This is a throwaway account made for judging; it holds no real data and its password is not used anywhere else.

## Known issues / still in progress

- The app runs on free tiers. If the live site shows errors, the Supabase project may have been paused after a period of inactivity and needs to be restored from the Supabase dashboard.
- Email confirmation is turned off, so sign-up accepts any email address and there is no password reset by email.
- Stretch goals not implemented: All/Open/Done filter, clear completed, due dates, drag-and-drop reordering, list sharing, password reset or GitHub sign-in.

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`docs/TEAM_GUIDE.md`](docs/TEAM_GUIDE.md) before opening a pull request. Branch from `main`, keep one task per PR, and run lint/typecheck/build before requesting review.
