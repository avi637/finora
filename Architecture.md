# Architecture — Finora

**Status:** Draft for approval · Matches PRD.md v1.0 · Read Rules.md before coding.

All examples follow **this project's** Next.js 16 conventions (`proxy.ts`, Cache Components).
Always confirm details in `node_modules/next/dist/docs/` — this version differs from older Next.js.

---

## 1. Technology Stack and Justification

| Layer | Choice | Why (and why not the alternative) |
|-------|--------|-----------------------------------|
| Framework | Next.js 16 (App Router, Turbopack, `cacheComponents: true`) | Already scaffolded; Server Actions remove the need for a separate API layer |
| UI | React 19 + TypeScript (strict) | Type safety across DB rows, forms, AI responses |
| Styling | Tailwind CSS 4 (CSS-first `@theme`) | Already installed; utility-first, no CSS-in-JS runtime |
| Components | shadcn/ui + Lucide icons | Copy-owned accessible components (Dialog, Table, Form controls) — no heavy UI framework |
| Charts | Recharts | React-native API, works with SSR-safe containers |
| Backend | Next.js Server Actions + 1 Route Handler | Chat streaming/parsing is the only true HTTP endpoint; everything else is an action |
| DB + Auth | Supabase (PostgreSQL, Auth, RLS) | One service for DB, auth, and row-level security — no custom server needed |
| AI | OpenAI API **and** Groq API, server-side, switchable | Groq is OpenAI-compatible → one SDK, a config switch, zero code change |
| Deploy | Netlify + Git/GitHub | Zero-config Next.js hosting (owner decision 2026-12-05; replaces Vercel) |

**Deliberately excluded:** Prisma/Drizzle (Supabase client is enough), Redux/Zustand (server state
+ local UI state only), tRPC, Redis, test frameworks beyond lint/typecheck/build (see Rules.md §18).

## 2. High-Level Architecture

```mermaid
flowchart LR
    subgraph Browser["Browser (Client Components)"]
        UI["Finora UI<br/>forms · charts · chat"]
    end

    subgraph Next["Next.js Server"]
        SA["Server Actions<br/>(mutations)"]
        RH["Route Handler<br/>POST /api/chat"]
        SC["Server Components<br/>(reads)"]
        DAL["Data Access Layer<br/>lib/supabase/*"]
    end

    subgraph Supa["Supabase"]
        PG[(PostgreSQL + RLS)]
        Auth[(Auth)]
    end

    subgraph AI["AI Providers"]
        O["OpenAI"]
        G["Groq"]
    end

    UI --> SA
    UI --> RH
    UI --> SC
    SA --> DAL
    SC --> DAL
    RH --> DAL
    DAL --> PG
    Auth --> UI
    RH -->|provider adapter| O
    RH -->|provider adapter| G
```

**Rule of thumb:** reads happen in Server Components, writes happen in Server Actions,
AI calls happen only in the Route Handler. Secrets never leave the server.

## 3. Frontend Architecture

- **Server Components by default.** Pages fetch data directly (no `useEffect` + `fetch` for
  primary data). Because Cache Components is on, any component reading the session sits behind
  a `<Suspense>` boundary with a `loading.tsx` / skeleton fallback.
- **Client Components only when interactive:** forms, dialogs, filters, charts, chat.
  They receive plain serializable props or call Server Actions.
- **State:** server state comes from the database on render; UI state (dialog open, filter
  values, chat input) is local `useState`. No global state library.
- **Mutations:** `<form action={serverAction}>` + `useActionState` for pending/error states,
  followed by `revalidatePath`/`updateTag` so the UI refreshes without a manual reload.

## 4. Backend Architecture

Two mechanisms only:

1. **Server Actions** (`"use server"`) — add/delete transaction, set budget, update profile,
   logout. Each action: validate input (Zod) → verify session → touch DB → revalidate.
2. **One Route Handler** — `POST /api/chat` (AI). Needs raw request/response handling and a
   long-running call, which actions handle less cleanly.

No REST API surface beyond `/api/chat`. No webhooks, no cron, no microservices.

## 5. Supabase Integration

Two clients in `lib/supabase/`:

| File | Used by | Reads cookies? |
|------|---------|----------------|
| `client.ts` → `createBrowserClient` | Client Components (rarely; auth UI only) | Uses `document.cookie` via `@supabase/ssr` |
| `server.ts` → `createServerClient` | Server Components, Actions, Route Handler | Yes — `next/headers` cookies |

- Install `@supabase/supabase-js` + `@supabase/ssr` in Phase 3 (not before).
- **Data Access Layer (DAL):** every query lives in `lib/supabase/queries.ts`. Pages and the
  AI summary call DAL functions — they never build queries inline. DAL functions resolve the
  user *inside* the function, so a caller can never pass someone else's `user_id`.
- Service-role key is **not used**. Every operation runs as the logged-in user, and RLS is the
  enforcement layer. (Never disable RLS to make something work.)

## 6. Database Schema

```sql
-- profiles: 1:1 with auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- transactions: the core table
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income','expense')),
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  transaction_date date not null,
  description text,
  created_at timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions (user_id, transaction_date desc);

-- budgets: one row per user per month ('YYYY-MM')
create table public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  month char(7) not null,           -- e.g. '2026-11'
  amount numeric(12,2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

-- messages: AI chat thread (optional persistence — PRD §13)
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz not null default now()
);
```

**Categories are not a table.** They are a frozen constant list in
`lib/constants/categories.ts` (e.g. income: Salary, Freelance, Other · expense: Food,
Transport, Shopping, Entertainment, Bills, Education, Health, Other) shared by forms, filters,
and the chart — one source of truth, zero joins.

**Amounts:** stored positive; `type` gives the sign. Format/display only in the UI.

### Database relationships

```mermaid
erDiagram
    USERS ||--o| PROFILES : "1:1"
    USERS ||--o{ TRANSACTIONS : owns
    USERS ||--o{ BUDGETS : owns
    USERS ||--o{ MESSAGES : owns
```

## 7. Authentication Flow

Supabase Auth, email + password.

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as proxy.ts (optimistic)
    participant S as Server Action / Server Component
    participant SB as Supabase Auth

    B->>SB: Sign up / Sign in
    SB-->>B: Session cookie (set via @supabase/ssr)
    B->>P: Navigate to /dashboard
    P-->>B: No session? redirect to /login (optimistic only)
    B->>S: Render page / run action
    S->>SB: Verify session (server-side, required)
    alt No valid session
        S-->>B: redirect('/login') or return error
    else Valid session
        S->>SB: Query with user's JWT (RLS applies)
        S-->>B: Rendered data
    end
```

Key points (Next 16 specific):
- `proxy.ts` at the project root (Next 16 renamed middleware → proxy) does **optimistic
  redirects only** — it is not the security boundary.
- The real check happens in a DAL `getCurrentUser()` helper used by every action and route.
- Because Cache Components is enabled, session reads happen inside `<Suspense>` boundaries;
  reading `cookies()` outside one is a build error.
- New signups get a `profiles` row via a DB trigger (`on auth.users insert`) or an
  upsert-on-first-login in the DAL — decided in Phase 3, kept to one mechanism.

## 8. API and Server Route Structure

| Route | Type | Purpose |
|-------|------|---------|
| `/` | Page | Redirect to `/dashboard` (or `/login` when signed out) |
| `/login`, `/signup` | Pages (route group `(auth)`) | Auth forms |
| `/dashboard`, `/transactions`, `/budget`, `/advisor`, `/settings` | Pages (route group `(app)`) | The five sections |
| `POST /api/chat` | Route Handler | AI conversation (the only endpoint) |
| `app/actions/*.ts` | Server Actions | `addTransaction`, `deleteTransaction`, `setBudget`, `updateProfile`, `logout` |

Every action and the route handler start with: parse/validate → `getCurrentUser()` → act →
`revalidatePath`. Missing session = `redirect('/login')` (or 401 JSON for the route handler).

## 9–10. OpenAI and Groq Integration

Both APIs are OpenAI-compatible, so **one adapter** covers both:

- Use the official `openai` npm package (server-only import).
- OpenAI: default `baseURL` + `OPENAI_API_KEY`.
- Groq: `baseURL: https://api.groq.com/openai/v1` + `GROQ_API_KEY`.

```
lib/ai/
  provider.ts   # getAI() → returns { baseURL, apiKey, model } from env config
  prompts.ts    # system prompt: role, rules, disclaimer
  summary.ts    # buildFinancialSummary(userId) → plain-text real numbers from DAL
```

**Model IDs are configuration, not code** — set via env vars (`AI_MODEL`) and confirmed at
build time, since provider model names change often. Do not hardcode a stale model name.

## 11. AI Provider Switching Mechanism

```
AI_PROVIDER=openai | groq     # the switch
AI_MODEL=<model id>           # optional per-provider default in code if unset
OPENAI_API_KEY=...            # used only when provider = openai
GROQ_API_KEY=...              # used only when provider = groq
```

`lib/ai/provider.ts` reads `AI_PROVIDER`, validates the matching key exists, and throws a
clear config error otherwise. Settings page **displays** the active provider (read-only)
so no admin UI is needed. Changing providers = change an env var + redeploy.

## 12. AI Chat Data Flow

```mermaid
sequenceDiagram
    participant U as User (chat UI)
    participant RH as POST /api/chat
    participant D as DAL (Supabase)
    participant P as Provider (OpenAI/Groq)

    U->>RH: { messages: [...] }
    RH->>RH: 1. verify session (401 if none)
    RH->>D: 2. buildFinancialSummary(user.id)
    D-->>RH: real numbers only (totals, category breakdown, budget status, recent txns)
    RH->>P: 3. system prompt + summary + last N user messages
    P-->>RH: 4. reply text
    RH->>D: 5. (optional) save both messages
    RH-->>U: 6. { reply } or error JSON
```

**Grounding rules encoded in the system prompt:**
1. Only the provided summary may be used for user-specific figures.
2. If a needed figure is absent from the summary, say you don't have it — never estimate it.
3. Educational guidance only: no guaranteed returns, no regulated investment advice.
4. Keep answers short, plain-language, and structured for chat reading.

Only a summary is sent (aggregate totals, not full row dumps) — minimizes data exposure and
token cost. MVP responses are non-streaming JSON (simple and reliable); streaming is a
stretch goal only if everything else is done.

## 13. Security Architecture

| Threat | Control |
|--------|---------|
| Client sees secrets | Secrets only in server env vars; `import 'server-only'` in `lib/supabase/server.ts` and `lib/ai/*` |
| Tampered form input | Zod validation server-side (client validation is UX only) |
| Direct POST to an action | Session re-verified inside every action |
| Cross-user data access | RLS on every table; DAL resolves user internally |
| Prompt-injected data requests | AI gets only the summary; system prompt forbids fabrication |
| XSS | React escaping + shadcn defaults; no `dangerouslySetInnerHTML` |
| Stale auth page access | `proxy.ts` optimistic redirect + server-side check |

### Supabase RLS Policies (apply to ALL four tables)

```sql
alter table public.transactions enable row level security;
-- same for profiles, budgets, messages

create policy "own rows select" on public.transactions
  for select using (auth.uid() = user_id);
create policy "own rows insert" on public.transactions
  for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.transactions
  for update using (auth.uid() = user_id);
create policy "own rows delete" on public.transactions
  for delete using (auth.uid() = user_id);
```

Repeat per table. **RLS is never disabled, and there is no bypass role in this project.**
Verification step (Phase 7): with two test accounts, account A's session must return zero
rows of account B.

## 14. Environment Variables

`.env.local` (git-ignored) — **no real values in this document:**

```bash
# Supabase (public = safe to expose to browser)
# (config.ts accepts either name — this project uses the modern PUBLISHABLE_KEY)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

# AI (server-only — never prefix with NEXT_PUBLIC_)
OPENAI_API_KEY=
GROQ_API_KEY=
AI_PROVIDER=groq
AI_MODEL=            # optional override
```

Rules: `.env.local` and `.env*.local` are already git-ignored (verify, don't weaken it);
no secrets in `NEXT_PUBLIC_*`; no placeholder secrets committed; Netlify env vars set at deploy.

## 15. Error Handling

- **Expected errors → return values.** Server Actions return
  `{ ok: true } | { ok: false, message: string }` consumed by `useActionState`, shown inline.
- **Unexpected errors → boundaries.** `app/error.tsx` (retry button) +
  `app/not-found.tsx`; route handler returns `{ error: string }` with 4xx/5xx status.
- **Never swallow:** no empty `catch {}`, no ignored promises. Log with `console.error` on the
  server; show a human message in the UI (design tone: say what happened + what to do).
- **AI-specific:** provider timeout/missing key → friendly chat error state that keeps the
  user's typed message so it isn't lost.

## 16. Suggested Project Folder Structure

```
finora/
├── proxy.ts                     # Next 16: optimistic auth redirect
├── app/
│   ├── layout.tsx               # fonts, metadata, root providers
│   ├── page.tsx                 # redirect to /dashboard
│   ├── error.tsx, not-found.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (app)/
│   │   ├── layout.tsx           # sidebar shell + Suspense
│   │   ├── dashboard/page.tsx
│   │   ├── transactions/page.tsx
│   │   ├── budget/page.tsx
│   │   ├── advisor/page.tsx
│   │   └── settings/page.tsx
│   └── api/chat/route.ts        # the only route handler
├── components/
│   ├── ui/                      # shadcn/ui primitives
│   ├── layout/                  # Sidebar, MobileNav, PageHeader
│   ├── dashboard/               # StatBand, SpendingChart, RecentTransactions
│   ├── transactions/            # TransactionForm, TransactionTable, Filters
│   ├── budget/                  # BudgetForm, BudgetProgress
│   ├── chat/                    # ChatWindow, MessageBubble, ChatInput
│   └── settings/                # ProfileForm
├── lib/
│   ├── supabase/                # client.ts, server.ts, queries.ts (DAL)
│   ├── ai/                      # provider.ts, prompts.ts, summary.ts
│   ├── actions/                 # transactions.ts, budget.ts, profile.ts
│   ├── constants/categories.ts
│   ├── validators/              # zod schemas
│   └── utils.ts                 # currency/date formatting
├── supabase/schema.sql          # tables + RLS (source of truth)
└── .env.local                   # git-ignored
```

Convention: one feature = one folder; shared things live in `lib/`. No file outside a feature
should import another feature's internals.

## 17. Assumptions

- A-1: single currency, symbol from one constant (default `$`, confirm if you want `₹`).
- A-3: chat persistence optional (table exists either way; MVP may skip writing to it).
- Model IDs and provider model availability confirmed during Phase 6 setup.
- Supabase project, API keys, and Netlify site are created by you in Phases 3 and 8 —
  this document intentionally contains no credentials or URLs.
