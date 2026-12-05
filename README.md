# Finora — AI-Powered Smart Financial Advisor

**Your Money. Your Clarity.**

Finora is a personal finance website for students and young professionals: sign up, record
income and expenses, set a monthly budget, and ask an AI assistant questions that are
answered from your **own** data — never invented numbers.

Five sections, nothing else:

| Section | What it does |
|---|---|
| **Dashboard** | Income, expenses, balance, spending chart, budget summary, recent transactions |
| **Transactions** | Add / filter / delete entries, search, category filters, CSV export |
| **Budget** | One spending limit per month with a live progress meter (amber at 80%, red on overspend) |
| **AI Advisor** | Chat with an assistant grounded in your real totals, budget status and recent entries |
| **Settings** | Real name/email, name update, active AI provider, log out |

Data is private per account — every table is protected by Postgres row-level security.

---

## Run it locally

**Prerequisites:** Node.js 20+, npm, a Supabase project.

```bash
git clone <your-repo-url>
cd finora
npm install
cp .env.example .env.local                      # then fill in the values (see below)
npm run dev
```

Open http://localhost:3000.

The database comes from one file: paste `supabase/schema.sql` into the Supabase SQL Editor
and run it (tables, indexes, RLS policies, and a trigger that creates a profile on sign-up).

> Sign-up emails: if Supabase's email rate limit bites, create test users the same way the
> project did — via the SQL Editor / dashboard — or disable confirmations for dev.

## Environment variables (names only)

Set in `.env.local` locally, and in the Netlify dashboard (Site configuration → Environment variables) for production. Never in code.

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (public by design) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key (public by design; RLS protects the data) |
| `AI_PROVIDER` | `openai` or `groq` — selects the advisor backend, no code change needed |
| `AI_MODEL` | Optional model-name override for the advisor |
| `OPENAI_API_KEY` | Server-only key, used when `AI_PROVIDER=openai` |
| `GROQ_API_KEY` | Server-only key, used when `AI_PROVIDER=groq` |

`.env.local` is git-ignored (`.gitignore` → `.env*`).

## Scripts

```bash
npm run dev     # development server (Next.js 16, Turbopack)
npm run lint    # ESLint
npm run build   # production build (also runs TypeScript checking)
npm run start    # serve the production build
```

Type-check without building: `npx tsc --noEmit`.

## How it was built

Documentation-driven, in phases — each phase verified before the next (Rules.md §20:
lint + typecheck + build + a real smoke of the feature):

1. **Setup** — tokens, fonts, shadcn/ui components, design system in CSS variables
2. **Design system & pages** — app shell, all five sections as static UI first
3. **Supabase & auth** — schema + RLS, sign-up/in/out, session-aware layout
4. **Transactions** — server actions, DAL, real data, cross-account isolation verified
5. **Dashboard & budget** — aggregates, chart, budget meter wired to the same DAL
6. **AI advisor** — `/api/chat` route, provider-agnostic (OpenAI/Groq), grounding rules
7. **Testing & security** — quality gates, RLS cross-check, security sweep, contrast audit,
   and a 46-check browser smoke test (`SMOKE-CHECKLIST.md`)
8. **Deployment** — GitHub + Netlify, post-deploy smoke, docs sync

Quality gates kept green throughout: **ESLint 0 problems, TypeScript 0 errors,
`next build` 12/12 pages**.

## Project docs

Read in this order:

- `PRD.md` — what the product is
- `Rules.md` — coding standards and hard restrictions (R1–R12)
- `Design.md` — palette, typography, spacing, components
- `Architecture.md` — data flow, folder layout, env vars, decisions
- `Tasks.md` — phase-by-phase progress tracker
- `SMOKE-CHECKLIST.md` — the manual browser test script

## Stack

Next.js 16 (App Router, Server Actions, `proxy.ts`) · TypeScript · Tailwind CSS ·
shadcn/ui + Radix · Supabase (Postgres + Auth + RLS) · Recharts · Zod · OpenAI/Groq
