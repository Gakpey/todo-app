# Contributing

Five people build this app through pull requests. Read `docs/superpowers/plans/2026-12-17-todo-app.md` ("Team Workflow") first. It says which task is yours and which files you own.

## Set up

1. `git clone` the repo and run `npm install`.
2. Copy `.env.example` to `.env.local`. Ask the lead privately for the **dev** Supabase URL and anon key. Do not use the prod project.
3. `npm run dev` and open http://localhost:3000.

## Branches and PRs

- Branch from the latest `main`: `feat/<area>` (auth, lists, items, docs-theme) or `fix/<short-name>`.
- One task per PR, about 400 changed lines or fewer. Open a **draft** PR early.
- Before you open it: `npm run lint && npm run typecheck && npm run build`.
- Fill in the PR template. Another teammate reviews; the author does not approve their own PR.
- `main` is protected: PR required, 1 approval, CI green. Squash merge. Rebase on `main` before merging.
- Commit messages: `feat:`, `fix:`, `docs:`, `chore:`, `test:` plus a short description.

## File ownership

Create files only inside your task's area. These shared files change only through a small separate PR agreed in chat first: `src/lib/types.ts`, `src/proxy.ts`, `src/lib/supabase/*`, `src/app/layout.tsx`, `package.json`, `.github/*`.

## Secrets (this repo is public)

- Never commit `.env.local` or any key. `.env.example` has placeholders only.
- The Supabase URL and anon key are safe to expose; they are still shared privately, not in the repo.
- The service-role key stays with the lead. Never paste any key in a PR, issue or screenshot.
- If you leak a key by mistake, tell the lead right away so it can be rotated.

## Next.js 16 note

This version differs from older Next.js: `middleware.ts` is now `src/proxy.ts`, and `cookies()` is async. Check `node_modules/next/dist/docs/` before using an API from memory.
