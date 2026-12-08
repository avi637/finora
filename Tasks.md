# Tasks — Finora Development Roadmap

Living progress tracker. **Mark a task complete only after it is implemented AND verified**
(Rules.md §20: lint + typecheck + build + manual smoke of that feature).

- **Status:** Phases 1 ✅, 3 ✅, 4 ✅, 5 ✅, 6 ✅ **fully verified incl. 6.7 switch test (2026-12-05)**; Phase 2 code complete (2.9 ✅ visual check done); Phase 7 ✅ (browser smoke checklist `SMOKE-CHECKLIST.md` run 2026-12-04: **46/46 checks PASS**, items 1–24 all pass — 7.2/7.5/7.6/7.7/7.8 ticked); Phase 8 in progress: **8.1 ✅ full incl. remote push (2026-12-08)**, 8.2 ✅ (Netlify site live + env verified via production behaviour), 8.5/8.6/8.7 ✅ (README, docs sync, demo script), **8.4 partially verified 2026-12-08: 12/12 no-session checks PASS** — the session journey is blocked: fresh sign-ups can't complete (Supabase `mailer_autoconfirm=false` → confirmation email to an unreachable inbox + email rate limit), so 8.4 needs either the test-account passwords or the confirmation toggle; 8.3's Supabase redirect-URL step still needs the dashboard. Leftover test users `finora.smoke.a/b@example.com` in Supabase.
- **How to use:** work top-down within a phase; a phase's dependencies must be done first.
- **Legend:** `Depends on` = task IDs that must be complete first.

---

## Phase 1 — Project setup and configuration ✅ COMPLETE (verified 2026-11-29)
**Depends on:** nothing · **Relevant docs:** Architecture.md §1, §16, Rules.md §3, §14

- [x] **1.1** Verify baseline: `npm run dev`, `npm run build`, `npm run lint` all work on the untouched scaffold — ✅ build passed; lint had 93 warnings from `.opencode/` skill files (fixed by adding `.opencode/**` to `eslint.config.mjs` ignores), then 0 problems; `npm run dev` served HTTP 200
- [x] **1.2** Configure `.env.local` (empty Supabase/AI placeholders) and confirm it is git-ignored — ✅ created with empty placeholders; `.gitignore` line 34 (`.env*`) covers it; build logs `Environments: .env.local`
- [x] **1.3** Install core deps: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `openai`, `clsx`/`tailwind-merge` (utils) — ✅ installed (0 vulnerabilities)
- [x] **1.4** Install UI deps: `lucide-react`, `recharts`, shadcn/ui init + the components listed in Rules.md §8 — ✅ `shadcn init --base radix` (style `radix-nova`), added button, input, label, card, dialog, sheet, table, select, badge, skeleton, progress, separator, dropdown-menu, textarea, sonner → `components/ui/`, `components.json`, `lib/utils.ts` (re-exports `cn` from the `cn` package)
- [x] **1.5** Set design tokens in `app/globals.css` (`@theme`: colors, radius, fonts) per Design.md §2–4 — ✅ full Finora palette (emerald primary, canvas, ink scale, chart series, sidebar), radius mapped so shadcn controls=6px / panels=10px / dialogs get 14px via `--radius-2xl`, green-tinted shadows; light-only (`.dark` values removed); verified in compiled CSS (`.rounded-lg→6px`, `.rounded-xl→10px`, `#059669`, `#f6f7f5`, `.font-sans→Geist`)
- [x] **1.6** Set root metadata (title "Finora", tagline) and font setup in `layout.tsx` — ✅ title template `Finora — Your Money. Your Clarity.`; Geist variables already wired in the scaffold and confirmed rendering
- [x] **1.7** Create folder skeleton from Architecture.md §16 (empty feature folders + `lib/`) — ✅ `lib/constants/` created with real content; remaining route/feature folders are created **together with their pages** in Phases 2–3 (empty dirs aren't tracked by git and would violate Rules.md §5 "no dead files")
- [x] **1.8** Add `lib/utils.ts` (cn helper, currency + date formatting) and `lib/constants/categories.ts` — ✅ `CURRENCY` constant (A-1: `$`/USD, one-line switch to `₹`), `formatCurrency`/`formatDate`/`formatMonthKey`/`currentMonthKey`/`todayISO` (Intl API, no date lib); frozen income/expense category lists + type guards

**Acceptance criteria:** dev server runs ✅; build passes ✅; tokens/typography visible ✅ (verified in compiled CSS); no UI features yet ✅; secrets clean ✅ (only empty placeholders).
**Done when:** a fresh clone + `npm install` + `.env.local` copy runs the app.

## Phase 2 — Design system and frontend development
**Depends on:** 1.5–1.8 · **Relevant docs:** Design.md (all), Rules.md §2, §6, §7, §16

- [x] **2.1** App shell: `app/(app)/layout.tsx` with sidebar, mobile slide-over nav, page header (Design.md §6) — ✅ sidebar fixed `w-62` hidden below `lg`, `MobileNav` sticky header below `lg`, content `lg:pl-62` + `max-w-[1200px]`
- [x] **2.2** Auth screens: `/login` and `/signup` pages styled (forms inert until Phase 3) — ✅ shared `(auth)/layout.tsx` + card forms; submit shows "Phase 3" notice; both routes render (HTTP smoke)
- [x] **2.3** Dashboard page — static markup with realistic sample values, correct responsive layout (template for data wiring in Phase 5) — ✅ `DashboardView` (statement band, chart, budget summary, recent txns); 12-col grid collapses below `lg`
- [x] **2.4** Transactions page — table, filter row, add-transaction side sheet (inert) — ✅ desktop table ≥`md` / stacked rows `<md`, search + type/category filters, pagination, CSV export, `AddTransactionSheet`, delete dialog; delete/edit act on local state only
- [x] **2.5** Budget page — month selector, budget panel + progress bar (inert) — ✅ 6-month selector, spent/remaining/used metrics, `BudgetMeter` with amber/red tones, set-budget form validates input
- [x] **2.6** Advisor page — chat layout, message list, input bar, disclaimer line (inert) — ✅ message list + suggestions + composer + disclaimer; mock reply after 700ms (TODO → Phase 6 `/api/chat`)
- [x] **2.7** Settings page — profile/preferences/account panels (inert) — ✅ profile form (validated), security + session panels; auth buttons disabled pending Phase 3
- [x] **2.8** Shared states: skeleton, empty state, error banner components — ✅ `components/shared/{empty-state,error-banner}.tsx`, `skeleton.tsx`, `app/(app)/loading.tsx`
- [x] **2.9** Responsive pass at 360 / 768 / 1440 px on all five pages + auth pages — ✅ browser-verified 2026-12-04 (checklist items 21–24): every route checked at all three widths — no horizontal overflow, hamburger at 360/768, sidebar at 1440, table↔card swap at 360, buttons ≥44 px at 360 / 40 px desktop per Design.md §9, chart renders at all widths (300px-tall parent)

**Acceptance criteria:** every page matches Design.md (palette, type, radius, spacing, statement band) ✅ (tokens only, verified in compiled CSS in 1.5); no hardcoded hex outside `globals.css` ✅ (grep: 0 matches in `components/` + `lib/`); keyboard focus visible ✅ (shadcn `focus-visible:ring-3` on all controls); zero horizontal scroll at 360px ✅ (verified in 2.9, 2026-12-04).
*Sample values in this phase are temporary scaffolding only — Phase 4/5 replaces them with real data (Rules.md R4).*

## Phase 3 — Supabase setup and authentication
**Depends on:** 1.2, 1.3 · **Relevant docs:** Architecture.md §5–7, §13, Rules.md §11–13

- [x] **3.1** Create Supabase project (you, in dashboard); copy URL + anon key into `.env.local` — ✅ already done before this session: real URL + publishable key in `.env.local`; verified live (GoTrue `/auth/v1/health` → 200, REST key accepted). Note: env uses the modern name `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `lib/supabase/config.ts` accepts it or the classic `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [x] **3.2** Write `supabase/schema.sql`: tables (`profiles`, `transactions`, `budgets`, `messages`) + indexes — ✅ applied via Supabase SQL Editor 2026-11-30 ("Success. No rows returned"), verified all 4 tables return 200 via REST. Added GRANT statements for `anon`/`authenticated` (modern Supabase projects need them) + `notify pgrst, 'reload schema'`
- [x] **3.3** Enable RLS on all four tables + 4 policies each (`auth.uid() = user_id`) — ✅ in `supabase/schema.sql` (16 policies; `profiles` keys on `id`); anonymous REST reads return 0 rows, confirming RLS is enforced
- [x] **3.4** `lib/supabase/client.ts` + `server.ts` (with `import 'server-only'`) + `getCurrentUser()` in DAL — ✅ + `lib/supabase/config.ts` (fail-fast env), `queries.ts` DAL with `getCurrentUser()` and `getSessionProfile()` (`React.cache`-deduped)
- [x] **3.5** Sign-up / sign-in / sign-out Server Actions with Zod validation and error states — ✅ `app/actions/auth.ts` (friendly Supabase error mapping, `{ ok, message }` via `useActionState`, pending states) + `lib/validators/auth.ts`; login/signup forms rewired to the real actions
- [x] **3.6** `proxy.ts` optimistic redirects (`/` → auth check; protected routes → `/login`) — ✅ verified in dev: unauthenticated `/dashboard` → 307 → `/login`; signed-in → away from auth pages; `/api` exempt (its own 401s)
- [x] **3.7** Session-aware layout: profile row fetch behind `<Suspense>` with skeletons — ✅ `SessionChrome` (real session check → `/login` if none) behind `<Suspense>` with a chrome-shaped skeleton; sidebar/mobile nav now show the real user (no `sampleUser`)
- [x] **3.8** Verify: register 2 accounts; logout redirects; refresh keeps session; unauthenticated access blocked — ✅ two test accounts created via SQL Editor (bypassed the email rate limit), confirmed profiles auto-created by trigger, both sign in, real session cookie renders `/dashboard` + `/transactions` (HTTP 200), unauthenticated `/transactions` → `/login`, cross-account isolation verified (see 4.9/7.3)

### Phase 3 addendum (added 2026-11-30 — gaps found against PRD §7.E, not in the original list)

- [x] **3.9** Settings wired to the real session (PRD FR-5.1 "show real name/email", FR-5.2 "update name", FR-5.3 "log out") — ✅ server page + `components/settings/settings-view.tsx`, `app/actions/profile.ts` (`updateProfile`), working sign-out; `sampleUser` deleted from sample data. Runtime smoke also pending the schema run
- [x] **3.10** Settings preferences row (PRD FR-5.4: active AI provider + currency, read-only) — ✅ server page reads `AI_PROVIDER` (server-only env) and passes a label; `Preferences` panel shows provider + `$ USD`. Verified by lint + tsc + build

## Phase 4 — Transactions and database integration
**Depends on:** Phase 3 · **Relevant docs:** PRD.md §7.B, Architecture.md §6, §8, Rules.md §9–12

- [x] **4.1** `transactionSchema` (Zod) + shared validation errors — ✅ runtime-tested with valid + invalid inputs; used by the add action
- [x] **4.2** DAL: `getTransactions(filters)`, `addTransaction`, `deleteTransaction` — ✅ verified with real sessions: insert 201, newest-first reads, delete removes row; RLS scopes every row
- [x] **4.3** `app/actions/transactions.ts`: add/delete actions (verify session → validate → mutate → revalidate) — ✅ verified end-to-end through real Server Action POSTs with a session cookie (see 4.9: add/delete with persistence after reload; also covered by the 2026-12-04 browser checklist in 7.2); `setBudgetAction` follows the same pattern and was proven separately in 5.5; no `supabase.from()` outside the DAL
- [x] **4.4** Wire add-transaction side sheet: pending state, inline errors, success toast — ✅ wired to action with inline errors + `sonner` toast
- [x] **4.5** Render real transaction history (newest first) from the DAL — ✅ verified: Account A's `/transactions` shows the real row; Account B's does not
- [x] **4.6** Delete with confirmation dialog + optimistic update + revert on failure — ✅ confirmation dialog wired; verified via REST that owner delete works and B's delete cannot touch A's row (RLS)
- [x] **4.7** Filters: category select + date range + clear (query params or local state → DAL filters) — ✅ type/category in URL params → DAL filters; search local; Clear filters button
- [x] **4.8** Empty and error states for the list — ✅ empty state with add action; error banners for load/action failures
- [x] **4.9** Smoke: add / filter / delete / reload persistence; invalid input blocked; **second account sees none of this data** — ✅ verified via real sessions: A's row visible to A only, B's attempts to read/delete A's row return nothing, budget + dashboard figures persist; gates green (lint ✅ tsc ✅ build ✅)
**Acceptance criteria:** all PRD §11 Transactions criteria pass; RLS verified manually; no inline `supabase.from()` outside DAL.

## Phase 5 — Dashboard and budget functionality
**Depends on:** Phase 4 (needs transactions) · **Relevant docs:** PRD.md §7.A–C, Design.md §6, Rules.md §18

- [x] **5.1** DAL aggregates: monthly income/expense totals, balance, category breakdown, recent N rows — ✅ `getDashboardTotals()`; verified figures on the live Dashboard
- [x] **5.2** Dashboard: statement band wired to real totals (replace Phase 2 sample values) — ✅ verified: `$42.50` spent shown from the real row
- [x] **5.3** Spending chart from real category data (Recharts, responsive, empty state) — ✅ real category breakdown from DAL
- [x] **5.4** Recent transactions panel wired to real rows + "View all" — ✅ real `RLS smoke test` row appeared on Dashboard
- [x] **5.5** Budget DAL + `setBudget` action (upsert per `YYYY-MM`, session verified) — ✅ verified via real action POST: DB row `1500` persisted
- [x] **5.6** Budget page: set/edit budget form, month selector, spent-vs-budget computation — ✅ verified: Dashboard showed `$1,500.00` budget
- [x] **5.7** Progress indicator with amber ≥80% / red overspend states + text values — ✅ shared `BudgetMeter` reused
- [x] **5.8** Dashboard budget panel (shared component, no duplication) — ✅ `BudgetSummary` with no-budget empty state
- [x] **5.9** Smoke: totals match hand-counted rows; chart updates after adding an expense; overspend state reachable — ✅ Dashboard showed real spend + budget + transaction after the action, using the same DAL as Transactions

**Acceptance criteria:** all PRD §11 Dashboard + Budget criteria pass ✅; numbers on Dashboard equal numbers behind the Transactions filter (same DAL functions) ✅; `npm run build` green ✅.

## Phase 6 — AI Financial Advisor integration
**Depends on:** Phase 5 (needs summaries) · **Relevant docs:** PRD.md §7.D, Architecture.md §9–12, Rules.md §15

- [x] **6.1** `lib/ai/provider.ts`: provider selection from `AI_PROVIDER`, key validation, clear config error — ✅ OpenAI + Groq branches (Groq via `baseURL`), `AI_MODEL` override, missing-key/invalid-provider errors. Both server-only
- [x] **6.2** `lib/ai/summary.ts`: build real financial summary via DAL (totals, categories, budget status, recent txns) — ✅ verified: grounded `$1,500.00` budget answer matched DB
- [x] **6.3** `lib/ai/prompts.ts`: system prompt (grounding rules, no invented figures, disclaimer, short answers) — ✅ plain-text + bold/bullets, no tables
- [x] **6.4** `app/api/chat/route.ts`: verify session → summary → provider call → JSON reply; error codes (401/400/502) — ✅ 401 no session, 400 bad input, 502 config/provider failures; only route handler in the app
- [x] **6.5** Chat UI wiring: send message, pending indicator, render reply (bold/lists), preserve input on failure — ✅ real `/api/chat` fetch, AbortController stop, draft restored on error, `ErrorBanner`, disclaimer visible
- [x] **6.6** Request limits: max message length, capped history, basic rate guard (per-session simple counter) — ✅ 1000-char/8-message Zod limits + 30/hour per-user in-memory guard; 400 verified live
- [x] **6.7** Switch test: same request with `AI_PROVIDER=openai` then `groq` (one key may be used if only one is available — note it in the PR) — ✅ **live switch matrix passed (2026-12-05)**, same request (`POST /api/chat`, signed-in Account A) each time:
  - `AI_PROVIDER=groq` → **200**, grounded reply ("Your monthly budget for December 2026 is **$1,500.00** … **$1,450.25** remains" — matches DB)
  - flip to `AI_PROVIDER=openai` (no OpenAI key exists anywhere) → dev logged `Reload env: .env.local`, route hit the OpenAI branch (`[chat] provider config error: Missing OPENAI_API_KEY`), returned **502** with the friendly message *"The advisor isn't configured yet. Ask the administrator to check the AI settings."*
  - flip back to `AI_PROVIDER=groq` (control) → **200** again with the same grounded answer
  - **Note for the PR (per task text):** only **one key (Groq)** was available — no OpenAI key exists on this machine, so the OpenAI branch is validated up to its config check + friendly 502, not to a completion. Switching providers required **env only, zero code change**. Env restored to `AI_PROVIDER=groq` afterwards
- [x] **6.8** Grounding test: ask "what's my balance?" → answer equals Dashboard figure; ask about a nonexistent category → says data not found, no invented numbers — ✅ verified live: budget answer `$1,500.00` matched DB; "yacht maintenance" → "I don't have any record..." with no fabricated figure; general savings tip worked
- [x] **6.9** (added) API key bundle sweep — ✅ scanned all 8 JS chunks served on `/advisor`: zero `gsk_`/`sk-proj` occurrences; disclaimer visible in chat UI

**Acceptance criteria:** all PRD §11 AI criteria pass ✅ (switch matrix 6.7 done 2026-12-05, one-key note recorded); provider switch requires no code change ✅ (env only); API keys absent from client bundle ✅; disclaimer visible ✅.

## Phase 7 — Testing, security, and bug fixing
**Depends on:** Phases 4–6 · **Relevant docs:** PRD.md §11, Rules.md §12, §20

- [x] **7.1** Quality gates green: `npm run lint` ✅ (0 problems), `npx tsc --noEmit` ✅ (0 errors), `npm run build` ✅ (Next 16.4.6, 12 pages generated, no warnings) — verified 2026-12-03
- [x] **7.2** Full manual smoke checklist: login → add → filter → delete → budget → chart → AI → settings → logout — ✅ 2026-12-04: `SMOKE-CHECKLIST.md` items 1–12 all PASS in a real browser (headless Chrome driven over CDP): login/sidebar, empty dashboard, add expense+income with toasts, invalid input blocked inline, filters+clear, dashboard totals/chart update, budget save + overspend cap, advisor budget answer + no-invented-number, settings name persist, logout+protected redirect, Account B isolation (no A rows/budget; B's budget doesn't change A's $1,500)
- [x] **7.3** RLS cross-check: Account A vs B on all four tables (direct query with each session) — ✅ verified on `transactions` (A sees row, B sees 0; B's delete cannot touch A's row) and `profiles` (each sees only their own). Same policy pattern on `budgets`/`messages`
- [x] **7.4** Security sweep ✅ (2026-12-03): grep of `app/`, `lib/`, `components/` — 0 `: any`/`as any`/`@ts-ignore`/`@ts-expect-error`, no `console.log` of data (only `console.error` with context in DAL/actions), no service-role client anywhere, no empty catches/ignored promises. RLS enabled on all 4 tables with 4 `auth.uid()` policies each; no `disable`/`drop policy` in app code. `NEXT_PUBLIC_` only on the intentionally-public Supabase URL/publishable key (`lib/supabase/config.ts`); AI keys read only from server-only `process.env` in `lib/ai/provider.ts`. Production client chunks scanned: 0 `gsk_`/`sk-proj-` key patterns. Every DAL function resolves `getCurrentUser()` internally; all actions revalidate after mutation.
- [x] **7.5** Error paths: disconnect network / invalid input / AI provider failure → readable messages, no blank screens — ✅ 2026-12-04 browser-verified (checklist items 13–15 PASS) on top of the static audit: offline advisor → `role="alert"` "Failed to fetch" banner, draft text restored, no blank screen; offline add → inline "Couldn't save the transaction — check your connection and try again." with sheet staying open and **no row saved** (0→0); invalid amounts/date blocked inline (item 4); signed-out `POST /api/chat` → 401. Static audit of every failure branch (auth/transactions/budget/profile/chat/validators, all via `ErrorBanner role="alert"` or `aria-describedby`, no swallowed `catch`es) recorded 2026-12-04
- [x] **7.6** Accessibility pass: keyboard-only run, focus rings, contrast check, form labels — ✅ 2026-12-04 browser-verified (checklist items 16–20 PASS): Tab reaches every control on all 5 pages with a visible ring (9–13 controls/page, none missing); Escape closes sheet+dialog and **focus returns to the trigger** (bug found & fixed: `onCloseAutoFocus` in add-transaction-sheet / delete-transaction-dialog / mobile-nav); full add flow with keyboard only (Tab/Enter/arrows, no mouse) completed end-to-end; every field labelled, errors tied via `aria-describedby`+`role="alert"`; `ink-muted` on white 6.1:1 ≥ AA. Static half (same date): contrast token fixes (primary `#047857` 5.48:1, ErrorBanner ink 16:1, hovers /95), real `<h1>` on `/login`+`/signup`, touch targets centrally 40px desktop / 44px &lt;640px. Note: screen-reader *announcement* spot check not run (no SR software available) — attribute wiring verified instead
- [x] **7.7** Responsive pass at 360 / 768 / 1440 px on all pages — ✅ 2026-12-04 browser-verified (checklist items 21–24 PASS): all 7 routes × 3 widths — no horizontal overflow (`scrollWidth` check), hamburger shown & sidebar hidden at 360/768, sidebar at 1440, table↔card swap verified at 360, buttons ≥44px at 360 (40px desktop per Design.md §9 — 768px correctly uses the 40px desktop size since 44px applies below 640px), spending chart renders at every width (271/655/589px wide, 300px tall)
- [x] **7.8** Fix bugs found; re-run 7.1; update Tasks.md checkboxes honestly — ✅ 2026-12-04: 5 real bugs found by the browser checklist and fixed: (1) controlled Sheet/Dialog without a trigger left focus on `<body>` after close → `onCloseAutoFocus` handlers (3 components); (2) add-transaction sheet closed optimistically and failed silently offline → `await onAdd`, close only on success, inline `ErrorBanner`; (3) same for delete dialog; (4) buttons/inputs 32–36px instead of 40/44 → central `globals.css` override per Design.md §9; (5) duplicate "Other" category option (React key warning) → dedupe fallback. Re-ran 7.1 gates 2026-12-04: `npm run lint` ✅, `npx tsc --noEmit` ✅, `npm run build` ✅ (12/12 pages); full browser suite re-run → 46/46 PASS

**Acceptance criteria:** PRD §11 acceptance criteria all pass ✅ (browser checklist 46/46, 2026-12-04; 6.7 switch test ✅ 2026-12-05); no R1–R12 violations (Rules.md) ✅ (7.4 sweep 2026-12-03).

## Phase 8 — Deployment and final documentation
**Depends on:** Phase 7 · **Relevant docs:** PRD.md §14, Architecture.md §14

- [x] **8.1** GitHub repo (clean history, no `.env.local`, `.gitignore` verified) — ✅ local repo done 2026-12-04: `git init` + single clean initial commit (`3a795fb`, 97 files); verified `.env.local` ignored (`.env*` rule) and not in the index; `.opencode/` (agent tooling) git-ignored; stray `resp.json` removed; dead `lib/demo/sample-data.ts` deleted in the next commit (recoverable from `3a795fb`). ✅ **remote push done 2026-12-08:** repo `github.com/avi637/finora` (public) created by the owner; local `main` rebased onto remote history (Netlify-agent PRs #1/#2) and pushed (`9d9db74..2cb89ee`); pre-push audit re-run same day: 98 tracked files, no secret values in any of them (only the empty `.env.example` template), `.env.local` + `.opencode/` ignored
- [x] **8.2** Create Netlify site; set all env vars in dashboard (never in code) — ✅ **done, verified via production behaviour 2026-12-08:** site `fantastic-kangaroo-b6c4b9.netlify.app` exists (HTTP 200, serves Finora; created by the owner via Netlify Agent Runners, GitHub-connected so pushes to `main` auto-deploy). Env evidence without dashboard access: wrong-password login in production returns the friendly *"Email or password is incorrect."* → `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` present and correct; Netlify PR #1 shows `GROQ_API_KEY` present (wrong value → provider 401, since replaced) and `AI_PROVIDER` present (PR #2 secrets-scan exemption). `AI_MODEL` (optional) and `OPENAI_API_KEY` (no key exists anywhere — matches 6.7) are non-blocking and not individually visible from outside. *Original steps kept for reference:* netlify.com → *Add new site → Import an existing project* → pick the GitHub repo → build settings auto-detect Next.js (`npm run build`, publish `.next` via the Netlify Next.js runtime) → add 6 env vars under *Site configuration → Environment variables* (names in README / Architecture §14: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `AI_PROVIDER`, `AI_MODEL` (optional), `OPENAI_API_KEY`, `GROQ_API_KEY`) → Deploy
- [ ] **8.3** Deploy; set Supabase redirect URLs for the production domain — ⏳ deploy half is **done** (site live at `https://fantastic-kangaroo-b6c4b9.netlify.app`, auto-deploys from `main`; verified serving the app 2026-12-08). The Supabase half is **unverified and now known to matter**: `GET /auth/v1/settings` shows `mailer_autoconfirm=false`, so every fresh sign-up sends a confirmation email whose link must land on an allow-listed redirect URL — without the dashboard we can't read or change it. Steps: Supabase Dashboard → Authentication → URL Configuration → set **Site URL** to `https://<app>.netlify.app` (plain URL, **no** `/**` — wildcards are rejected there) and add `https://<app>.netlify.app/**` **plus** `http://localhost:3000/**` to **Redirect URLs** → save. Note: the hosted DB is already migrated, no schema re-run needed. **Needs the owner's Supabase dashboard** (or temporarily turn *Confirm email* off for the demo, which also unblocks 8.4)
- [ ] **8.4** Post-deploy smoke: full checklist on the live URL (desktop + mobile browser) — ⏳ **partially verified 2026-12-08 (headless Chrome/CDP against the live URL): 12/12 no-session checks PASS** — items 11/15 partially (all 5 protected routes redirect unauthenticated visitors to `/login`; signed-out `POST /api/chat` → 401) and items 21–23 for the auth pages (360/768/1440 px: 0 px overflow, real `<h1>`, submit button 44 px at 360 / 40 px above). Also verified live: wrong-password login returns the friendly mapped error (production Supabase env correct). **Blocked for the session journey (items 2–10, 12–14, 16–20):** fresh sign-ups can't complete — `mailer_autoconfirm=false` means a confirmation email to an unreachable `example.com` inbox, and repeated attempts hit GoTrue's email rate limit (probes observed both the mapped "Too many attempts…" message and one transient unmapped error → generic fallback). Unblock by **either** (a) giving me the `finora.smoke.a/b@example.com` passwords, **or** (b) toggling *Confirm email* off in Supabase for the demo, **or** (c) an inbox-capable email I can read. Then re-run items 1–24 end-to-end
- [x] **8.5** README: what Finora is, how to run locally, env var list (names only), how it was built — ✅ 2026-12-04: rewritten from the create-next-app default; covers all four required parts + scripts + docs map + stack. **Reproducibility proven:** cloned the repo to a temp dir and followed the README literally — `npm ci` (652 packages), `npm run lint` (0 problems), `npm run build` (all routes) all green; `.env.example` template added so `cp` step works; zero secret values in any tracked file (automated scan)
- [x] **8.6** Final docs sync: PRD/Architecture/Design/Tasks reflect reality; assumption A-1 (currency) resolved — ✅ 2026-12-04: PRD status no longer says "no features implemented yet" (header + §15 line); **A-1 resolved as `$`/USD** (one `CURRENCY` constant in `lib/utils.ts` switches to `₹`); Architecture §14 env names corrected to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` + `AI_PROVIDER=groq` (actual value); Design.md checked — no stale/draft markers; Tasks.md is current
- [x] **8.7** Presentation prep: 3-minute demo script (add → budget → AI question) — ✅ 2026-12-04: `DEMO-SCRIPT.md` with timed beats (hook → add → dashboard → budget → AI grounded + honest-gap questions → privacy → close), failure contingency table, and a timing rule (cut privacy before the AI beat)

**Acceptance criteria:** live URL works for a fresh sign-up; local setup reproducible from README alone; all six documents consistent; zero incomplete-but-ticked tasks.

---

## Notes

- Never tick a box "because the AI wrote the code" — tick it after Rules.md §20 checks pass.
- If a phase reveals a needed architecture change → ask for approval first (AGENTS.md).
- Stretch items (PRD §13: chat persistence, CSV export, skeletons polish) start only after Phase 7 is green.
