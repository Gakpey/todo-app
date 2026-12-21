# QA checklist

Manual test plan for the to-do app. Role 5 owns this file. Run it before a release and again after any teammate's PR merges (that is the regression pass).

Status: `—` not run, `PASS`, `FAIL` (open a bug issue), `BLOCKED` (feature not merged yet).

## Before you start

1. Ask Role 1 privately for the **dev** Supabase URL and anon key; put them in `.env.local` (never in a PR, issue or screenshot).
2. Confirm Role 1 has applied `supabase/migrations/0001_init.sql` to the dev project.
3. Create two accounts with a password used nowhere else: **User A** and **User B**.
4. Run the automated checks:
   ```bash
   npm run lint && npm run typecheck && npm test && npm run build
   ```
   The RLS suite skips on its own without the service-role key; only Role 1 runs it.
5. Use the dev environment for all destructive tests. Never test against production.

## 1. Auth (Role 2)

| # | Test | Steps | Expected | Status |
|---|---|---|---|---|
| A1 | Sign up | Submit a new email + 6-character password | Redirected to `/`, logged in | — |
| A2 | Sign up duplicate email | Reuse an existing email | "An account with this email already exists." | — |
| A3 | Log in wrong password | Submit correct email, wrong password | "Wrong email or password." | — |
| A4 | Required fields | Submit empty email and password | "Email and password are required." | — |
| A5 | Short password | Use 5 characters | Minimum-length message, no account created | — |
| A6 | Email normalisation | Sign up with ` Ada@Example.COM `, log in as `ada@example.com` | Same account, login works | — |
| A7 | Log out | Click sign out, then press Back | Cannot see private data; redirected to `/login` | — |
| A8 | Session persistence | Refresh, close and reopen the tab | Still logged in | — |
| A9 | Signed-in on `/login` | Visit `/login` and `/signup` while logged in | Redirected to `/` | — |
| A10 | Protected route while signed out | Open `/` and `/lists/<id>` logged out | Redirected to `/login` | — |

## 2. Lists (Role 3)

| # | Test | Steps | Expected | Status |
|---|---|---|---|---|
| L1 | Create list | Add a list with a normal name | Appears on dashboard with "0 open" | — |
| L2 | Blank name | Submit empty/whitespace name | "Give the list a name.", nothing saved | — |
| L3 | Long name | Submit 101 characters | "Name is too long (max 100)." | — |
| L4 | Rename | Rename an existing list | New name visible after reload | — |
| L5 | Delete confirmation | Click delete | Dialog warns that items go with the list | — |
| L6 | Cancel delete | Cancel the dialog | List and its items remain | — |
| L7 | Delete cascade | Delete a list with items | List and all its items are gone after reload | — |
| L8 | Open count | Add 3 items, tick 1 | Card shows "2 open" | — |
| L9 | Empty state | Log in with a user who has no lists | Friendly "no lists yet" message, no broken layout | — |
| L10 | Own lists only | As User B, open `/` | Only B's lists, never A's | — |

## 3. Items (Role 4)

| # | Test | Steps | Expected | Status |
|---|---|---|---|---|
| I1 | Add item | Type text and submit | Row appears immediately and after reload | — |
| I2 | Blank item | Submit empty/whitespace text | "Write something first.", nothing saved | — |
| I3 | Long item | Submit 501 characters | Rejected with a clear message | — |
| I4 | Edit text | Use pencil / double-click, Enter to save | New text persists after reload | — |
| I5 | Cancel edit | Press Escape mid-edit | Original text restored | — |
| I6 | Toggle done | Tick and untick an item | Struck through + dimmed, moves below open items, persists | — |
| I7 | Delete item | Delete a row | Row disappears immediately and after reload | — |
| I8 | Ordering | Add several items over time, tick one | Open items first, each group oldest first | — |
| I9 | Progress | Tick items in a list of 5 | "N of 5 done" updates | — |
| I10 | Empty list | Open a list with no items | "Nothing here yet…" message | — |
| I11 | All done | Tick every item | "All done. Nice work." message | — |
| I12 | Missing list | Open `/lists/garbage` and a random UUID | 404 / notFound, no stack trace | — |

## 4. UI polish and accessibility (Role 5)

| # | Test | Steps | Expected | Status |
|---|---|---|---|---|
| U1 | Mobile width | Set viewport to **375px** on every screen | No horizontal scroll, no clipped text | — |
| U2 | Desktop width | Check same screens at ~1280px | Sensible line lengths, nothing stretched oddly | — |
| U3 | Tap targets | Measure buttons, checkboxes, links | At least **40px** | — |
| U4 | Dark mode | Enable OS dark mode | Readable contrast, no white backgrounds or invisible text | — |
| U5 | Keyboard only | Tab through each screen; Space to toggle, Enter/Escape when editing | Visible focus ring, logical order, no keyboard traps | — |
| U6 | Labels | Inspect inputs/buttons in browser devtools | Every input has a label; icon buttons have accessible names | — |
| U7 | Error messages | Trigger validation errors | Text is visible, associated with the field, readable in dark mode | — |
| U8 | Reduced motion | Enable "reduce motion" in OS/browser | Animations are minimal or disabled | — |
| U9 | Empty states | View empty dashboard, empty list, all-done list | Friendly copy, no blank white panel | — |

## 5. Security (Role 5)

| # | Test | Steps | Expected | Status |
|---|---|---|---|---|
| S1 | Cross-user URL | As User B, open `/lists/<A's list id>` | 404 / notFound, no A data | — |
| S3 | Cross-user REST read | With B's session token, `GET /rest/v1/lists` and `/items` | Empty result, never A's rows | — |
| S4 | Cross-user REST write | With B's token, PATCH/DELETE A's row id by UUID | Rejected (0 rows / error); A's data unchanged | — |
| S5 | Spoofed ownership | Insert a list/item with `user_id` = A's id | Rejected by RLS | — |
| S6 | Item into foreign list | With B's token, insert an item into A's list | Rejected by insert policy | — |
| S7 | Server Action arguments | Call `addItem`/`toggleItem`/`deleteItem` directly with `null`, garbage ids, other users' ids; also call `renameList` and `deleteList` on another user's list id | Rejected or treated as missing; no data leak in errors; the other user's list is unchanged | — |
| S8 | XSS string | Type `<script>alert(1)</script>` as a list name and item text | Shown as literal text, never executed | — |
| S9 | Secrets scan | `git grep -nE "service_role\|sb_secret_\|eyJ"` and check PRs/screenshots | No service-role key, secret key or JWT committed | — |
| S10 | Dependency audit | `npm audit` | No critical/high findings, or reported to Role 1 | — |
| S11 | Anonymous access | Sign out and call Supabase REST with the anon key only | No rows returned | — |

### How to run S3, S4 and S11

1. The app keeps the session in cookies and calls Supabase from the server, so the browser's Local Storage and Network tab do not show a Supabase token. Get one by signing in against the Supabase API directly.
2. In a throwaway PowerShell session, set the project values from `.env.local` and log in as **User B**:
   ```powershell
   $url = "<NEXT_PUBLIC_SUPABASE_URL from .env.local>"
   $anon = "<NEXT_PUBLIC_SUPABASE_ANON_KEY from .env.local>"
   $login = Invoke-RestMethod -Method Post -Uri "$url/auth/v1/token?grant_type=password" `
     -Headers @{ apikey = $anon } -ContentType "application/json" `
     -Body '{"email":"<User B email>","password":"<User B password>"}'
   $token = $login.access_token
   ```
3. Build the request headers:
   ```powershell
   $headers = @{ apikey = $anon; Authorization = "Bearer $token" }
   ```
4. **S3:** `Invoke-RestMethod -Uri "$url/rest/v1/lists" -Headers $headers`, then the same for `/rest/v1/items`. Expect empty results.
5. **S4:** using A's list UUID, call `Invoke-RestMethod -Method Patch -Uri "$url/rest/v1/lists?id=eq.<A list UUID>" -Headers $headers -Body '{"name":"hacked"}' -ContentType "application/json"`, then repeat with `-Method Delete`. Expect zero rows changed and A's list intact. Repeat for an item UUID on `/rest/v1/items`.
6. **S11:** repeat step 4 with a headers object containing **only** `apikey` (no `Authorization`). Expect no rows.
7. Never paste a real token into a PR, issue or screenshot — tokens expire. Use throwaway accounts only.

**If any of S1, S3–S7 works:** stop, do **not** post the working exploit in a public issue. Message Role 1 privately with the steps, affected IDs and impact.

## Bug report template

```markdown
**Title:** [area] short description
**Severity:** critical / high / medium / low
**Steps to reproduce:**
1.
2.
**Expected:**
**Actual:**
**Environment:** browser, viewport, OS, branch/commit
**Screenshot:** attach, but crop out emails, tokens and keys
```

## Definition of done for a release

- All tests above are `PASS`, or explicitly marked `BLOCKED` and called out in the PR
- `npm run lint && npm run typecheck && npm test && npm run build` pass
- Two-account security tests pass with no leaks
- README live URL and judge account are accurate
- Role 1 has reviewed and merged the PRs; CI is green
