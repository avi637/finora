# Finora — 3-Minute Demo Script

Goal: show the full loop — **add → budget → AI question** — plus one privacy beat.
Practice once with the timer; the beats below are hard caps, not targets.

**Before you start (30 min early):** `npm run dev` warm, logged in as the demo account,
browser at 1440 px, tabs closed. If the advisor is on Groq, confirm the key works by sending
one throwaway message first.

---

## 0:00–0:25 — The hook (one line, then straight into the app)

> "Most finance apps are either a spreadsheet nobody updates or a bank-sync tool that's
> too complex. Finora is the middle ground: log your spending in seconds, see where the
> money went, and ask an AI questions about **your** data — it can never invent numbers."

Show: login screen → **Sign in** → sidebar appears with the real user's name.

## 0:25–0:55 — Add transactions (the 15-second promise)

1. **Transactions → Add transaction** (side sheet opens).
2. Add an **expense**: `Food / Weekly groceries / $42.00 / today` → Save →
   green toast, row appears at the top.
3. Add an **income**: `Salary / $1,500.00` → Save.
4. *Optional flex:* type `-5` in Amount first → show the inline red error → fix it.

> "Validation is inline, nothing is lost, and it's saved the moment I hit Save."

## 0:55–1:20 — Dashboard: the picture updates

Point at three things, don't read them:

- Statement band (income / spent / balance) — **totals moved because of what I just added**
- Spending chart (bars by category)
- Recent transactions — the new row is already there

> "Same data, three views — no refresh, no manual sync."

## 1:20–1:45 — Budget: set a limit, watch the meter

1. **Budget → set this month's budget** to a number you know will overspend
   (e.g. `$200` with the groceries already logged) → Save.
2. Show the meter with its **red/amber** state and the "X used / Y left" text.

> "One limit per month, progress as you go — amber at 80%, red when you blow past it."

## 1:45–2:25 — AI advisor (the wow moment)

Ask **two** questions:

1. **Grounded:** *"How much did I spend on Food this month?"* → answer quotes the real
   figure. Say it: *"That number comes from my actual transactions, not a guess."*
2. **Honest gap:** *"What did I spend on yacht maintenance?"* →
   → *"I don't have any record of…"* — **pause here.** This is the trust beat:

> "It says it doesn't know instead of making something up. Every answer carries a
> visible disclaimer — educational guidance, not financial advice."

## 2:25–2:45 — Privacy (one beat, no theatrics)

> "Everything is isolated per account — Supabase row-level security means account B
   literally cannot read account A's rows. Verified in testing, not just claimed."

*(If time: log out → try `/dashboard` → bounces to login. Five seconds.)*

## 2:45–3:00 — Close

> "Next.js 16, TypeScript, Supabase with RLS on every table, and a provider-agnostic AI
   layer — switch between OpenAI and Groq with one env var. Lint, type-check and
   production build all green, plus a 46-check browser test. Deployable to Netlify as-is."

---

### If something goes wrong

| Failure | Move |
|---|---|
| Advisor slow / key error | Ask the budget question instead ("Am I on track?") — it's also grounded |
| No transactions yet | Do the add beat first; the whole script assumes 2–3 rows exist |
| Sign-in rate-limited | Have a second demo account ready (SQL Editor creates users instantly) |
| Screen too small | Stay at 1440 px; responsive behavior is a *separate* offer, don't burn time |

### Timing check

Run it twice back-to-back. If you're over 3:00, cut beat 4 (privacy) to the spoken line
only — never cut the honest-gap AI question; it's the differentiator.
