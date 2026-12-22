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
3. Create your local environment file:
   ```bash
   cp .env.example .env.local
   ```
   Ask the team lead privately for the **development** Supabase URL and anon key. Do not use the production project, and never commit `.env.local`.
4. Apply `supabase/migrations/0001_init.sql` in the Supabase SQL editor for the dev project (the lead normally does this).
5. Start the app:
   ```bash
   npm run dev
   ```
6. Open http://localhost:3000.

### Environment variables

| Variable | Where it goes | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local` and Vercel | Dev project URL for local work |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `.env.local` and Vercel | Public by design; RLS protects the data |
| `SUPABASE_SERVICE_ROLE_KEY` | Local only, team lead only | Bypasses RLS; used by `tests/rls.test.ts`. **Never** add it to Vercel, a PR or a screenshot |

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

> **To be filled in by the team lead before final submission.** Create a throwaway account on the live site with one list containing a mix of done and open items, then add its email and password here. Do not reuse a personal password.

## Known issues / still in progress

- The browser tab title is still the Next.js starter default; updating it touches a shared file and needs team agreement.
- Responsive pass, full theme tokens and the two-account security run are still to do (see the QA checklist).
- Stretch goals not implemented: All/Open/Done filter, clear completed, due dates, password reset or GitHub sign-in.

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`docs/TEAM_GUIDE.md`](docs/TEAM_GUIDE.md) before opening a pull request. Branch from `main`, keep one task per PR, and run lint/typecheck/build before requesting review.
