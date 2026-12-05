# Rules — Finora

Strict development rules. **These override habit.** The coding agent must follow this file
for every change. Conflicts between documents: Rules.md wins for *how* to build,
PRD.md wins for *what* to build, Design.md wins for *how it looks*.

---

## 1. TypeScript Standards

- `strict: true` stays on. No `any` without a written reason in a comment; prefer
  `unknown` + narrowing. Never use `@ts-ignore` / `@ts-expect-error` to silence real errors.
- Define types once: DB row types in `lib/supabase/database.types.ts` (or hand-written
  interfaces), shared UI types in `lib/types.ts`. No duplicate interfaces per file.
- Server and Client types never mix across the `'use client'` boundary except for
  serializable props (no functions except event handlers, no class instances, no Dates passed
  from server → client without serializing).
- Prefer `type` for unions/aliases, `interface` for object shapes you may extend. One export per concept.
- Validate external input with Zod → output a typed value. Never trust `FormData` directly.
- Currency amounts: handled as `number` with 2-decimal rounding at write/format time;
  the DB column is `numeric(12,2)`.

## 2. React Component Guidelines

- Server Components by default; add `'use client'` only for interactivity (and keep the
  directive as low in the tree as possible).
- One component per file; file name matches the component name (PascalCase).
- Components are **presentational + props**; data fetching stays in pages/layouts.
- Props are typed with an explicit `type XProps = { ... }`. Destructure in the signature.
- No side effects in render. `useEffect` only for genuinely external synchronisation.
- No inline styles; no `!important`; classes only.
- Conditional rendering via early returns for whole states; no deeply nested ternaries.
- Components must handle loading / empty / error states when they render fetched data.
- Don't build a component used once unless it removes real duplication — no speculative abstraction.

## 3. Next.js App Router Conventions

- This is **Next.js 16 with `cacheComponents: true`** — read `node_modules/next/dist/docs/`
  when unsure; older tutorials (middleware, `getServerSideProps`) do not apply.
- Route protection: optimistic redirect in `proxy.ts` **and** `getCurrentUser()` inside every
  action/route handler. Never rely on `proxy.ts` alone.
- Session reads happen inside `<Suspense>` boundaries with `loading.tsx`/skeleton fallbacks.
- Mutations = Server Actions (`'use server'`); only `POST /api/chat` is a Route Handler.
- After every successful mutation call `revalidatePath`/`updateTag` so UI updates without reload.
- Colocate: page + its components in the feature folder. Route groups `(auth)` / `(app)`.
- No client-side fetching of primary data (`fetch('/api/...')` from components is forbidden
  except the chat call).
- Metadata via `export const metadata` in layouts/pages; no `next/head` hacks.

## 4. Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Components / files with components | PascalCase | `TransactionTable.tsx` |
| All other files | kebab or camelCase (match folder) | `queries.ts`, `budget-progress.tsx` |
| Server actions | camelCase verb-first | `addTransaction`, `deleteTransaction` |
| DAL functions | camelCase `get*` / `update*` | `getTransactionsByUser` |
| Route folders | kebab-case, lowercase | `/transactions`, `/advisor` |
| CSS variables / tokens | kebab with prefix | `--color-primary` |
| Env vars | SCREAMING_SNAKE | `NEXT_PUBLIC_SUPABASE_URL` |
| DB tables/columns | snake_case | `transaction_date` |
| Zod schemas | noun | `transactionSchema` |

Type prefixes: `T` only for React types (`TSuspenseProps` not required elsewhere); DB rows use
`Transaction`, `Budget`, `Profile`, `Message`.

## 5. Folder Organization

- Follow the structure in Architecture.md §16. Don't invent new top-level folders.
- `components/ui/` is **only** shadcn/ui primitives — never hand-edit beyond what shadcn generates
  unless the change is a deliberate, documented design-system update.
- Feature code never imports from another feature — shared code goes to `lib/`.
- No dead files: delete code you replace; don't leave `old/`, `backup/`, `test2/` files.
- Routes are pages; data logic lives in `lib/`; markup lives in components.

## 6. Reusable Components

- Promote to `components/<feature>/` only after a second real use.
- Design tokens (color, radius, spacing) come from `globals.css` `@theme` — never hex literals
  inline in a component.
- Use Lucide icons with a consistent 16/18/20px size; `aria-label` on icon-only buttons.
- shadcn/ui is the base for buttons, inputs, dialog, table, select, toast — extend those, don't
  build parallel versions.

## 7. Tailwind CSS Conventions

- Tailwind 4: tokens in `app/globals.css` via `@theme`. No `tailwind.config.js`.
- Utility classes only; extract a component when a class string repeats 3+ times.
- Responsive: mobile-first (`sm/md/lg`), never fixed pixel widths for layout (max-w is fine).
- Never override shadcn's internal classes unless Design.md requires it.
- Prohibited per Design.md §11: gradients, blur/glass, ALL-CAPS label styles, emoji icons.

## 8. shadcn/ui Usage

- Install only components actually used: button, input, label, card, dialog, sheet, table,
  select, badge, sonner (toast), skeleton, progress, separator, dropdown-menu, textarea.
- Don't install a chart/calendar/complex component from shadcn when Recharts covers the need.
- Keep shadcn files as generated; adapt via `className` props and token changes in `globals.css`.

## 9. Form Validation

- **Client:** HTML constraints + Zod for immediate feedback (UX only).
- **Server:** the same Zod schema runs inside the Server Action — the authority.
- Error messages are shown next to the field and are specific ("Amount must be greater than 0").
- Actions return `{ ok: false, message }` via `useActionState`; show pending state; disable
  double-submit while pending.
- Money inputs reject negatives, letters, and >2 decimals.

## 10. API / Action Error Handling

- Expected errors → returned values (`{ ok, message }`), not thrown exceptions.
- Unexpected errors → caught, logged server-side (`console.error` with context), and surfaced
  as a generic friendly message.
- **Never** empty `catch {}`, never ignored promises, never a bare `finally` that hides failure.
- Route Handler returns correct status codes: 401 no session, 400 bad input, 502/504 AI provider issue.
- Every user-facing failure tells the user what to do next.

## 11. Database Access Rules

- All queries go through `lib/supabase/queries.ts` (DAL). Pages/actions never call
  `supabase.from(...)` inline.
- Always filter by `user_id` implicitly via RLS with the user's own client; never construct a
  query with a `user_id` taken from client input.
- One `select` per need — don't fetch full tables to compute a total the DB can aggregate.
- Use parameterized client methods only (no string-built SQL in app code).
- Migration SQL lives in `supabase/schema.sql`, versioned in git. Schema changes are additive
  when possible and documented in Tasks.md.

## 12. Supabase RLS Requirements

- **Every table has RLS enabled before any code touches it.**
- Four policies per user table: select / insert / update / delete with `auth.uid() = user_id`.
- **Never disable, skip, or weaken RLS to make something work. Never add a service-role bypass.**
- If a query returns nothing unexpectedly: fix the policy or the client session — not the rule.
- Phase 7 includes a two-account cross-access check (see PRD acceptance criteria).

## 13. Authentication Security

- Verify the session inside **every** Server Action and Route Handler (`getCurrentUser()`).
- Redirect unauthenticated users to `/login`; authenticated users away from `/login`.
- Never trust hidden form fields, client state, or query params for identity.
- Logout clears Supabase session cookies server-side, then redirects.

## 14. Environment Variable Security

- Secrets live in `.env.local` only (git-ignored) and Netlify env settings.
- **AI keys are server-only**: never `NEXT_PUBLIC_`, never in client components, never logged.
- `lib/supabase/server.ts`, `lib/ai/*` import `import 'server-only'` as a build-time guard.
- Never commit real keys, tokens, passwords, database URLs, or user IDs to any file.
- Missing env var → fail fast with a clear config error at startup of that code path.

## 15. AI API Security

- The AI route verifies the session first (401 otherwise). One user's data never reaches
  another's prompt: summary is built from the DAL with the verified `user_id`.
- The model receives a **summary**, not raw tables; it is instructed to never invent figures.
- Never put API keys in prompts, logs, or client responses.
- Cap request size (message length/count) to avoid runaway costs; handle provider timeout.
- Keep the educational-governance disclaimer visible in the chat UI.

## 16. Responsive Design Requirements

- Every page verified at 360px / 768px / 1440px (browser devtools is enough).
- No horizontal scrollbars at 360px. No overlapping text. Tap targets ≥44px.
- Sidebar collapses to slide-over below 1024px (Design.md §7).
- Charts must render on mobile (Recharts `ResponsiveContainer` in a sized parent).

## 17. Accessibility Standards

- Semantic HTML first; ARIA only to fill real gaps.
- Contrast ≥4.5:1 text / ≥3:1 large text — check `ink-muted` on white.
- Keyboard: full operability, visible focus, dialogs trap and restore focus, Escape closes.
- All inputs labelled; errors linked with `aria-describedby`; live regions for async status.
- No meaning by color alone (signs, text, icons accompany).
- Respect `prefers-reduced-motion`.

## 18. Performance Guidelines

- Keep the bundle lean: no lodash/dayjs/moment/axios — use native APIs and small utilities
  (one date lib only if truly needed; prefer `Intl` + `Date`).
- Dynamic-import Recharts only on the dashboard page if it bloats the main bundle.
- Images: only `next/image`; no large decorative assets.
- No premature memoisation; add `useMemo`/`React.memo` only when measured need exists.
- Build must stay green; watch bundle warnings.

## 19. Git Commit Conventions

- Conventional Commits: `type(scope): summary` — types: `feat`, `fix`, `docs`, `style`,
  `refactor`, `test`, `chore`. Scope = feature (`transactions`, `budget`, `ai`, `auth`).
- Example: `feat(transactions): add category filter with date range`.
- Small, meaningful commits; never commit `.env.local` or build output.
- Pull from `main` before starting; no force-push to shared branches.

## 20. Testing Requirements (lightweight — you are on a deadline)

Heavy test frameworks are **out of scope**. Quality comes from these gates, run after every task:

1. `npm run lint` — passes.
2. `npx tsc --noEmit` (or editor errors) — zero type errors.
3. `npm run build` — succeeds.
4. **Manual smoke check** of the touched feature in the browser, including its empty state,
   loading state, and one failure path (e.g. submit invalid input).
5. Phase 7 full smoke pass using the checklist in Tasks.md (includes the two-account RLS check).

Optional (only if nearly free): a few pure-function unit checks for `lib/utils` money formatting.
Do not add a test framework, CI matrix, or E2E tooling in this project timeline.

**Never claim a feature is complete without running the applicable checks above.**

---

## Hard Restrictions (violating any = stop and fix)

| # | Never |
|---|-------|
| R1 | Expose API keys in frontend code or `NEXT_PUBLIC_*` variables |
| R2 | Disable, weaken, or bypass RLS to make something work |
| R3 | Access or display another user's financial data |
| R4 | Hardcode fake/dummy financial data in the production UI (demo seed must be clearly separated and opt-in) |
| R5 | Use TypeScript `any` without a documented reason |
| R6 | Create unnecessary components, files, or dependencies |
| R7 | Silently ignore errors (no empty catch, no ignored rejections) |
| R8 | Claim a feature complete without running §20 checks |
| R9 | Add features outside PRD §12 scope without explicit user approval |
| R10 | Overwrite existing project config (`next.config.ts`, `tsconfig.json`, `package.json` scripts, `proxy.ts`) without reading it first |
| R11 | Commit secrets, real credentials, or personal data |
| R12 | Change architecture (data model, provider approach, folder layout) without approval per AGENTS.md |
