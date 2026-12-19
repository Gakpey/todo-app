# Contributing

Read `docs/TEAM_GUIDE.md` first. It says what each role owns and which names to use.

## Set up

1. Clone the repo and run `npm install`.
2. Copy `.env.example` to `.env.local`. Ask role 1 privately for the **dev** Supabase URL and anon key. Do not use the prod project.
3. `npm run dev`, then open http://localhost:3000.

## Branches and PRs

- Branch from the latest `main`: `feat/<area>`, `fix/<name>` or `docs/<name>`.
- One task per PR, about 400 changed lines or fewer. Open a draft early.
- Before review: `npm run lint && npm run typecheck && npm run build`.
- Fill in the PR template. Another teammate reviews; nobody approves their own PR.
- `main` is protected: PR required, 1 approval, CI green. Squash merge.
- Commit messages: `feat:`, `fix:`, `docs:`, `chore:` or `test:` plus a short description.

## Secrets

This repo is public. Never commit `.env.local` or any key, and never paste one in a PR, issue or screenshot. If you leak one by mistake, tell role 1 right away so it can be rotated.

## Next.js 16 note

This version differs from older ones: `middleware.ts` is now `src/proxy.ts`, and `cookies()` is async. Check `node_modules/next/dist/docs/` before using an API from memory.
