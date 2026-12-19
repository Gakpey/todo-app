# Team guide

Five people, one repo, everything through pull requests. The stack is Next.js 16 (App Router, Server Actions), Tailwind, and Supabase (Postgres + Auth). Hosting is Vercel.

## Roles

| # | Role | Owns | Branch |
|---|------|------|--------|
| 1 | Infra and integration | Repo, Vercel and Supabase setup, database schema and RLS, PR reviews and merging, final deployment checks | `chore/*` |
| 2 | Auth and session | Sign up, log in, log out, session persistence, route protection, auth error states | `feat/auth` |
| 3 | Lists | Lists dashboard and CRUD, only the signed-in user's lists, open-item count per list | `feat/lists` |
| 4 | Items | Items screen inside a list, CRUD, done styling | `feat/items` |
| 5 | Polish, QA, security, docs | Responsive layout, empty states, usability, cross-user access testing, seeded judge account, README, optional demo video | `feat/polish`, `docs/*` |

## What already exists on `main`

- `src/lib/supabase/server.ts` and `client.ts`: `createClient()` for server and browser code.
- `src/proxy.ts`: refreshes the session and redirects signed-out visitors to `/login` (Next.js 16 calls this file "proxy"; older versions call it "middleware"). Role 2 owns it from here.
- `src/lib/types.ts`: `FormState = { error: string | null }`, the return type of form actions.
- `src/components/Header.tsx`: stub. Role 3 fills it in (signed-in email, sign-out button).
- `supabase/migrations/0001_init.sql`: tables `lists` and `items` with Row Level Security. Every row has a `user_id` that defaults to `auth.uid()`. You do not need to pass it on insert.
- `tests/rls.test.ts`: cross-user isolation tests (need the service-role key, so only role 1 runs them).

## Contracts between roles

Use these names so the pieces fit without rework.

**Role 2, auth** (files: `src/app/login`, `src/app/signup`, `src/app/auth/actions.ts`, `src/components/AuthForm.tsx`, `src/lib/validation.ts`, `tests/validation.test.ts`)
- `validateCredentials(email, password): string | null`. Rules: both required, email contains `@`, password at least 6 characters.
- Server actions `signUp`, `signIn`, `signOut`. On success `signUp` and `signIn` redirect to `/`.
- Messages: "Email and password are required.", "Wrong email or password.", "An account with this email already exists."
- Email is trimmed and lowercased before calling Supabase.
- Signed-in users who open `/login` or `/signup` go to `/` (already in the proxy).
- Open a draft PR in the first hour. Everyone else needs login to test.

**Role 3, lists** (files: `src/app/page.tsx`, `src/app/lists/actions.ts`, `src/components/ListCard.tsx`, `src/components/ConfirmDialog.tsx`, `src/components/Header.tsx`)
- Actions `createList`, `renameList`, `deleteList`, all revalidating `/`.
- Name is trimmed, 1 to 100 characters. Messages: "Give the list a name.", "Name is too long (max 100)."
- Each card shows the list name (links to `/lists/[id]`) and "N open", where N counts items with `done = false`.
- Delete asks for confirmation and says the items go with it.
- Show a friendly empty state for a user with no lists.

**Role 4, items** (files: `src/app/lists/[id]/page.tsx`, `src/app/lists/[id]/actions.ts`, `src/components/ItemRow.tsx`)
- Actions `addItem`, `updateItemText`, `toggleItem`, `deleteItem`, each revalidating `/lists/[id]` and `/`.
- Text is trimmed, 1 to 500 characters.
- Open items first (oldest first), done items below, struck through and dimmed.
- If the list id does not exist or is not yours, call `notFound()`. The database returns no row, so this also covers other people's lists and malformed ids.
- Until the lists PR merges, add test lists through the Supabase dashboard.

**Role 5, polish, QA, security, docs**
- Theme tokens and dark mode in `src/app/globals.css`. The responsive pass on merged screens comes after roles 2 to 4 merge. Check 375px wide and desktop. No horizontal scroll, tap targets at least 40px.
- Security testing: with two accounts, try reading, editing and deleting the other account's lists and items by URL and by direct requests to the Supabase REST API using your own session token. Report anything that works.
- The judge account: sign up on the live site, then create at least one list with a mix of done and open items. Do not use a password you use anywhere else.
- `README.md`: what was built, stack and hosting, how to run locally, live URL, test account, known issues.

**Role 1, infra** applies the migration to the dev and prod Supabase projects, sets the Vercel environment variables, reviews and merges every PR, and runs the final live check of the whole brief.

## Workflow

1. Branch from the latest `main`. One task per PR, about 400 changed lines or fewer. Open a draft early.
2. Before opening for review: `npm run lint && npm run typecheck && npm run build`.
3. Fill in the PR template: what it does, which brief items it covers, how you tested it.
4. Another teammate reviews. Nobody approves their own PR. Squash merge after CI is green and the branch is rebased on `main`.
5. Only edit your own files. A change to a shared file (`src/lib/types.ts`, `src/lib/supabase/*`, `src/app/layout.tsx`, `package.json`, `.github/*`) goes in its own small PR, agreed in chat first.

## Secrets

This repo is public. Never commit `.env.local` or paste a key in a PR, issue or screenshot. The Supabase URL and anon key are safe to expose by design, but we still share them privately. The service-role key stays with role 1 and is never added to Vercel.

## Stretch goals (only after the live URL passes the whole brief)

One per person, each its own PR: All/Open/Done filter and clear completed, due dates with overdue highlight, keyboard and screen-reader pass, password reset or GitHub sign-in.
