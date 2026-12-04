# Finora — Browser Smoke Checklist

Use this to verify Phase 7 tasks **7.2, 7.5, 7.6, 7.7** (and Phase 2 task **2.9**).
Run the app with `npm run dev` and open `http://localhost:3000`.

Two test accounts exist in Supabase:

- `finora.smoke.a@example.com`
- `finora.smoke.b@example.com`

Ask me for their passwords if you don't have them (they are not stored in this repo).

> Record a PASS / FAIL next to each item. When you're done, paste the results back
> to me and I'll tick the matching boxes in `Tasks.md` (only the ones that pass).

---

## Pre-verified by automated checks (2026-12-04 — no need to re-do these)

Run with a headless Chromium against the dev server: **25/25 checks passed**.
Screenshots for `/login` and `/signup` at 360/768/1440 are in
`%TEMP%\finora-browser\screenshots\`.

- **Item 14 (offline submit)** — ✅ PASS: submitting while offline shows the
  inline banner *"Can't reach the server — check your internet connection and
  try again."*, page intact, button re-enabled, no blank screen. (Bug found &
  fixed this session: `guardAction` in `lib/utils.ts`, wired into all 5 forms.)
- **Item 15 (401 unauthenticated)** — ✅ PASS: `POST /api/chat` → 401;
  `GET` → 405; protected routes → 307 `/login`; `/login`+`/signup` → 200.
- **Item 16 (focus rings)** — ✅ PASS: every Tab stop on `/login` shows a ring
  (email, password, Sign in, Create one link).
- **Item 19 (validation)** — ✅ PASS: empty submit → "Please fill out this
  field."; bad credentials → visible `role="alert"` with
  "Email or password is incorrect."; every field has a real label.
- **Item 20 (contrast)** — ✅ PASS: computed from compiled tokens, all pairs
  ≥4.5:1 after this session's fixes (details in `Tasks.md` 7.6).
- **Item 21–23 (responsive, login+signup)** — ✅ PASS at 360/768/1440: zero
  horizontal scroll, buttons/inputs ≥44px at 360px (inline text links are
  WCAG-exempt), exactly one `h1`, title/lang correct.
- **Item 24 (chart)** — code-verified: sized parent + horizontal bars; still
  worth one visual glance at the three widths **on `/dashboard`**.

**Still needs a human/session:** items 1–13 (journey on protected pages —
I have no session: signup API is rate-limited and confirmation emails are on),
17–18 (keyboard run on protected pages), and the protected-page responsive pass.

---

## A. Core journey (Task 7.2)

Sign in as **Account A** with `finora.smoke.a@example.com`.

1. **Login** — `/login` → enter A's email + password → Submit.
   - Expected: redirected to `/dashboard`; sidebar shows A's name/email.
2. **Dashboard empty/existing state** — note the income, expenses, balance and
   the spending chart. Write down the three headline numbers (you'll compare later).
3. **Add a transaction** — go to `/transactions` → click **Add transaction**.
   - Choose type **Expense**, category **Food**, amount **42.50**, date = today,
     description `Browser smoke expense`.
   - Click **Add transaction** in the sheet.
   - Expected: green toast "Transaction added." and the new row appears at the top
     of the table (newest first).
4. **Invalid input is blocked (also 7.5)** — open **Add transaction** again:
   - Submit with an empty amount → inline message "Enter an amount greater than 0 (max 2 decimals)."
   - Try `-5`, `0`, `12.345` → same inline message; no row added.
   - Clear the date and submit → "Choose a date."
   - Expected: nothing is saved; errors appear next to the correct fields.
5. **Add income** — type **Income**, category **Salary**, amount **5000**, today's
   date, description `Browser smoke income`. Expected: row appears, toast shown.
6. **Filter** — use the **Filter by type** select → **Expense**.
   - Expected: only expense rows shown; URL shows `?type=expense`.
   - **Filter by category** → **Food**. Expected: only the `42.50` Food row.
   - Type `browser smoke` in **Search transactions**. Expected: matching rows only.
   - Click **Clear filters**. Expected: all rows restored, search box empty.
7. **Dashboard totals update** — go back to `/dashboard`.
   - Expected: income/expense/balance reflect the two rows you just added;
     **Recent transactions** shows both; chart shows the Food slice.
8. **Budget** — go to `/budget` → month selector = current month → amount **1500**
   → save. Expected: "Budget saved", spent vs remaining shown, progress bar fills.
   - Overspend check: set a very small budget (e.g. **1**) for this month →
     expected: bar capped at 100% with a separate overspend label, red tone.
9. **AI Advisor** — go to `/advisor`.
   - Click suggestion **Am I on track with my budget?** (or type it) → Enter.
   - Expected: "Thinking…" indicator, then an answer containing **$1,500.00**
     (or whatever your saved budget is) — it must match the Dashboard figure.
   - Ask **"How much did I spend on yacht maintenance?"** → expected: AI says it
     has no record of that category, with **no invented number**.
   - Disclaimer "Finora's advisor can make mistakes — check important numbers."
     is visible below the composer.
10. **Settings** — go to `/settings`.
    - Expected: A's real name and email; Preferences show the active AI provider
      and `$ USD`.
    - Change display name → save → **reload the page** → expected: new name persists.
11. **Logout** — click **Sign out**. Expected: redirected to `/login`;
    visiting `/dashboard` directly redirects to `/login` (protected route).

## B. Account isolation (Task 7.2 / 7.3 confirmation)

12. Sign in as **Account B** (`finora.smoke.b@example.com`).
    - Expected: `/dashboard` shows **zero** for income/expenses/balance (or only
      B's own rows), and `/transactions` does **not** show A's smoke rows.
    - Expected: B cannot see A's budget. If B sets a budget, A's figure is unchanged.

## C. Error paths (Task 7.5)

13. **AI failure** — with DevTools → Network → **Offline** checked, send an advisor
    message. Expected: readable error banner (e.g. "Couldn't reach the advisor…"),
    your text is restored in the input, no blank screen. Turn Offline back off.
    - Optional: set an invalid/missing AI key in `.env.local`, restart dev, send a
      message → expected: "The advisor isn't configured yet…" (502 friendly message).
14. **Network failure on add** — Offline + submit a valid transaction. Expected:
    inline error, no silent failure, no duplicate row when back online.
15. **Protected route while signed out** — after logout, open `/api/chat` via
    DevTools fetch in the console:
    `fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:'hi'}]})}).then(r=>console.log(r.status))`
    Expected: **401**.

## D. Keyboard accessibility (Task 7.6)

16. On each page, press **Tab** repeatedly: focus must be visible on every control
    (a ring). No control should be unreachable.
17. On `/transactions`, open **Add transaction**: press **Escape** → sheet closes
    and focus returns to the **Add transaction** button. Repeat on the delete
    confirmation dialog.
18. Complete a whole add operation using only **Tab / Enter / arrow keys / Space**
    (no mouse).
19. Verify every form field has a visible label (Amount, Category, Date,
    Description, Email, Password, Full name). Error messages are read aloud by a
    screen reader (they use `role="alert"` / `aria-describedby`).
20. Contrast check: muted text (`ink-muted`) on white must be readable (AA, ≥4.5:1).

## E. Responsive (Task 7.7 + 2.9)

Set DevTools device width to each of **360 px**, **768 px**, **1440 px** and check
**every** page: `/dashboard`, `/transactions`, `/budget`, `/advisor`, `/settings`,
`/login`, `/signup`.

21. **360 px** — no horizontal scrollbar, no overlapping text, buttons ≥44 px tall,
    sidebar replaced by the hamburger menu, table replaced by stacked cards.
22. **768 px** — same checks; hamburger menu still present (sidebar appears at ≥1024).
23. **1440 px** — sidebar visible, 12-column dashboard grid, no overflow.
24. **Chart** — the spending chart renders at all three widths (Recharts
    ResponsiveContainer inside a sized parent).

---

## Result summary (filled in 2026-12-04 — automated browser run, 46/46 checks PASS)

| Task | Items | Result |
|------|-------|--------|
| 7.2 core journey | 1–12 | **PASS** (all 12; 9b: advisor replied "I don't have any information about spending on yacht maintenance", no invented figure) |
| 7.5 error paths | 13–15 | **PASS** (13 offline advisor banner + draft restored; 14 offline add inline error, 0 rows saved; 15 → 401) |
| 7.6 accessibility | 16–20 | **PASS** (focus rings, Escape+focus return, keyboard-only add, labels/aria, contrast 6.1:1) |
| 7.7 / 2.9 responsive | 21–24 | **PASS** (7 routes × 360/768/1440, no overflow, ≥44px buttons at 360, chart renders) |

Bugs found and fixed during this run: focus restore after sheet/dialog close,
optimistic-close + silent offline failure in add/delete, control heights
(40px desktop / 44px touch), duplicate "Other" category option.
Gates re-run after fixes: lint ✅ · tsc ✅ · build ✅ (12/12 pages).
