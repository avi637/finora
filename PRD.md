# PRD — Finora

**Full name:** Finora – AI-Powered Smart Financial Advisor
**Tagline:** Your Money. Your Clarity.
**Version:** 1.0 (MVP)
**Status:** Implemented and verified — Phases 1–7 complete (see `Tasks.md`); Phase 8 deployment pending
**Type:** Personal finance management website with an AI chat assistant

---

## 1. Product Overview

Finora is a web application that helps students, young professionals, and everyday users
understand and manage their personal money. A user signs up, records income and expenses,
sets a monthly budget, and talks to an AI assistant that answers questions using the user's
**actual** financial data.

The product has exactly **five sections**: Dashboard, Transactions, Monthly Budget,
AI Financial Advisor, and Settings. Everything else is out of scope.

## 2. Problem Statement

Most personal finance tools are either too simple (a note or spreadsheet nobody keeps
updated) or too complex (bank sync, investments, portfolios). Beginners who want to build a
money habit have no middle ground: a clean place to log spending, see where the money went,
set a monthly limit, and ask a plain-language question when something is unclear.

Finora solves that one problem well, and nothing else.

## 3. Project Objectives

1. Let a user record income and expenses in under 15 seconds.
2. Show a clear monthly financial picture (income, expenses, balance, spending chart).
3. Let a user set a monthly budget and see how much is left, at a glance.
4. Let a user ask an AI questions and get answers grounded in their real data — never invented numbers.
5. Keep user data private and isolated per account (Supabase RLS).
6. Ship a polished, responsive, light-themed UI that looks like a modern fintech product.
7. Complete as a college project on time — small scope, no unnecessary technology.

## 4. Target Audience

- College students tracking pocket money / part-time income.
- Young professionals building their first monthly budget.
- Anyone who wants a simple, private money tracker with a built-in "ask me anything" assistant.

## 5. User Personas

**Persona 1 — Aanya, 20, student**
Gets a monthly allowance plus freelance tutoring income. Never kept a budget. Wants to know
"Why is my balance low mid-month?" and get a simple answer. Uses a phone most of the time.

**Persona 2 — Rohan, 24, first job**
Earns a fixed salary, has rent, food, and transport costs. Wants a monthly spending limit and
a quick check: "Am I overspending on food compared to last month?" Prefers a desktop view.

**Persona 3 — The evaluator (professor)**
Checks that login works, data is private per user, the five sections function, and the AI
gives sensible, non-fabricated answers. Values a clean UI and clear documentation.

## 6. Main Use Cases

| # | Use case | Actor | Outcome |
|---|----------|-------|---------|
| UC-1 | Sign up / log in | New / returning user | Access to personal dashboard |
| UC-2 | Add income or expense | User | Transaction stored, totals update |
| UC-3 | Filter and review history | User | Finds specific transactions |
| UC-4 | Delete a transaction | User | Mistake removed, totals update |
| UC-5 | Set / update monthly budget | User | Budget limit recorded for the month |
| UC-6 | Check budget usage | User | Sees spent vs. remaining with a progress bar |
| UC-7 | Ask the AI a finance question | User | Grounded answer using real data |
| UC-8 | Update profile / log out | User | Account maintained securely |

## 7. Functional Requirements

### A. Dashboard
- **FR-1.1** Display total income for the current month.
- **FR-1.2** Display total expenses for the current month.
- **FR-1.3** Display available balance (all-time income − expenses).
- **FR-1.4** Show a monthly spending chart (expenses grouped by category for the current month).
- **FR-1.5** Show the 5–8 most recent transactions.
- **FR-1.6** Show a simple budget summary (spent vs. budget) if a budget is set.

### B. Transactions
- **FR-2.1** Add an income or expense with amount, date, category, and optional description.
- **FR-2.2** Choose from a fixed set of categories (income and expense categories).
- **FR-2.3** View full transaction history (newest first).
- **FR-2.4** Delete a transaction (with confirmation).
- **FR-2.5** Filter by category and by date range.
- **FR-2.6** Validate all inputs; reject invalid amounts and dates with a visible message.

### C. Monthly Budget
- **FR-3.1** Set or update a budget amount for a specific month.
- **FR-3.2** Display total budget, amount spent, and remaining amount for the selected month.
- **FR-3.3** Show budget utilization as a progress indicator.
- **FR-3.4** Indicate clearly when spending exceeds the budget (overspend state).

### D. AI Financial Advisor
- **FR-4.1** Provide a chat interface (user message → assistant reply).
- **FR-4.2** Answer general personal-finance questions (budgeting, saving, debt basics).
- **FR-4.3** Answer questions about the user's own finances **using real data fetched server-side**
  (totals, category breakdown, budget status, recent transactions).
- **FR-4.4** Never invent financial figures: all user-specific numbers must come from the database summary.
- **FR-4.5** Support both OpenAI and Groq as providers, switchable by configuration (no code change).
- **FR-4.6** Show loading, success, and error states in the chat.
- **FR-4.7** Display a short educational disclaimer (guidance, not regulated investment advice).

### E. Settings
- **FR-5.1** Display basic profile (name, email).
- **FR-5.2** Update display name.
- **FR-5.3** Log out.
- **FR-5.4** Show basic preferences (selected AI provider, currency display) read-only or with limited choice.

## 8. Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-1 | Security | RLS on every table; no secrets in client code; auth checked in every server action |
| NFR-2 | Performance | Dashboard usable on 4G; initial load under ~3 s on desktop |
| NFR-3 | Responsive | Works at 360 px (mobile), 768 px (tablet), ≥1280 px (desktop) |
| NFR-4 | Accessibility | Keyboard navigable, visible focus, AA contrast, labelled form fields |
| NFR-5 | Data integrity | Amounts stored to 2 decimal places; one currency per deployment |
| NFR-6 | Reliability | Every failure shows a readable error; never a blank screen or silent failure |
| NFR-7 | Portability | Deploys to Netlify with environment variables only |

## 9. Feature Descriptions

**Dashboard** — the "one-glance" screen. Three headline figures (income, expenses, balance),
one spending chart, recent activity, and a budget hint. It answers "how am I doing this month?"

**Transactions** — the data entry and review screen. A form (side panel on desktop, sheet on
mobile) plus a filterable table. Add, filter, delete. That's all.

**Monthly Budget** — one number per month: how much can I spend. Progress bar against actual
spending, with a clear overspend state.

**AI Financial Advisor** — a chat panel. Before each AI call, the server builds a compact
financial summary (real numbers only) from Supabase and passes it into the prompt with strict
instructions: use these figures, never make up any.

**Settings** — profile display, name update, provider/currency preference display, logout.

## 10. User Journeys

**Journey 1 — First-time user**
Sign up → lands on empty dashboard with a clear empty state → goes to Transactions → adds first
income → adds two expenses → returns to Dashboard and sees totals and chart → sets a budget.

**Journey 2 — Mid-month check**
Logs in → reads balance and budget bar → notices food spending is high → opens AI advisor →
asks "Where am I overspending this month?" → gets an answer using actual category totals →
goes to Transactions and filters by Food to review.

**Journey 3 — Correcting a mistake**
Realizes a wrong entry → opens Transactions → filters by date → deletes the row (confirms) →
Dashboard totals update automatically.

## 11. Acceptance Criteria

**Dashboard**
- [ ] Shows current-month income, expenses, and all-time balance from real DB data.
- [ ] Chart renders current-month expenses by category; shows an empty state when no data.
- [ ] Recent transactions list matches the newest rows in the database.

**Transactions**
- [ ] Valid form adds a transaction that appears in history and updates dashboard totals.
- [ ] Invalid input (empty/zero/negative amount, bad date) is blocked with a visible message.
- [ ] Delete removes the row after confirmation; totals update.
- [ ] Category and date filters return correct results and can be cleared.

**Budget**
- [ ] Saving a budget for a month is reflected immediately after reload.
- [ ] Progress bar = spent ÷ budget, capped display at 100% with a separate overspend label.
- [ ] Selecting another month shows that month's budget and spend.

**AI Advisor**
- [ ] A question about the user's own money returns numbers that match the dashboard.
- [ ] With no data, the AI says it cannot find data instead of inventing figures.
- [ ] Provider switch via environment variable works without code changes.
- [ ] API key never appears in client-side code, network responses, or the browser bundle.

**Settings**
- [ ] Profile shows the logged-in user's real name and email.
- [ ] Name update persists after reload.
- [ ] Logout ends the session and redirects to login; protected routes reject access after logout.

**Overall**
- [ ] Two different accounts cannot see each other's data (verified manually).
- [ ] Layout is usable at 360 px, 768 px, and 1440 px.

## 12. Out of Scope

Explicitly **not** in Finora (do not build):

- Stock market or crypto tracking, investment portfolios, forecasting
- Bank account linking, payment gateways, real money movement
- Financial news feeds, multiple dashboards, admin panel
- Multiple AI agents, microservices, third-party APIs beyond OpenAI and Groq
- Dark mode, i18n/multi-currency, mobile-native apps, offline mode
- Social features, shared budgets, notifications/push, email campaigns

## 13. MVP Definition

**In the MVP (must ship):**
Auth (email/password) → Transactions CRUD + filters → Dashboard totals/chart/recent →
Monthly budget + progress → AI chat with real-data grounding and provider switch →
Settings (profile, logout) → responsive, accessible, light-theme UI → deployed on Netlify.

**Nice-to-have only if time remains (in priority order):**
1. Chat history persisted across sessions (MVP may keep the thread in memory).
2. CSV export of transactions.
3. Loading skeletons instead of simple spinners.

If any of these threaten the deadline, they are cut — the five core sections are mandatory.

## 14. Success Criteria

- All five sections work end-to-end with real data (no mock data in the final build).
- Zero cross-user data leakage (RLS verified).
- `npm run lint`, TypeScript build, and `npm run build` all pass.
- Manual smoke checklist (Tasks.md, Phase 7) passes on desktop and mobile widths.
- UI reviewed against Design.md and judged clean, consistent, and polished.
- Project deployed and demonstrable via a live URL.

## 15. Assumptions & Open Questions

| # | Assumption | Needs confirmation? |
|---|-----------|---------------------|
| A-1 | Single currency per deployment; display symbol held in one config constant (default `$`) | **Resolved 2026-12-04:** keeping `$` (USD) — all UI, tests and smoke checks use it. To switch to `₹`, change the one `CURRENCY` constant in `lib/utils.ts` |
| A-2 | Auth is email + password only (Supabase); no Google login | Yes if you want social login |
| A-3 | Chat thread kept for the current session; persistence optional (see §13) | Optional |
| A-4 | Transactions are single-entry (no transfer between own accounts) | Assumed final |
| A-5 | Budget is one amount per calendar month (no per-category budgets) | Assumed final |
| A-6 | AI gives educational guidance only, with a visible disclaimer | Assumed final |

This PRD is implemented (see `Tasks.md`); a task is only marked
complete after it is implemented **and** verified.
