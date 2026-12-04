# Design — Finora

**UI/UX specification** · Light theme only · Read before any UI work (Rules.md §6).
This document defines *what to build visually*. Do not invent new colors, radii, or type sizes.

---

## 1. Brand Identity

| | |
|---|---|
| Product | Finora — AI-Powered Smart Financial Advisor |
| Tagline | Your Money. Your Clarity. |
| Feel | A premium modern fintech SaaS: calm, precise, trustworthy, fast |
| Personality | Clear over clever. Statement-paper clarity, not a trading terminal |
| Anti-goals | No gradients-as-decoration, no glassmorphism, no dark mode, no stock tickers, no gimmick animation, no wall of identical cards |

**Voice:** sentence case everywhere. Buttons name their action ("Add transaction", "Save
budget"). Errors say what happened and what to do. Never apologetic, never vague, no emoji.

**Signature move — the statement band.** Wherever money is summarized (dashboard, budget),
figures sit on a shared ruled baseline inside one panel, separated by hairlines — like the
header of a bank statement — instead of a row of identical rounded cards. This single
device carries the product's identity.

## 2. Color Palette

All values are CSS variables defined once in `app/globals.css` via Tailwind `@theme`.

### Core
| Token | HEX | Use |
|-------|-----|-----|
| `canvas` | `#F6F7F5` | Page background (off-white, faint green undertone) |
| `surface` | `#FFFFFF` | Panels, cards, tables, dialogs |
| `surface-muted` | `#EFF1EE` | Table headers, input fills, inactive chips |
| `border` | `#E3E7E1` | Default hairlines |
| `border-strong` | `#CFD6CE` | Inputs, dividers needing emphasis |
| `ink` | `#0F1C17` | Headings, primary figures |
| `ink-muted` | `#586560` | Labels, secondary text (≥4.5:1 on white — verify) |
| `ink-faint` | `#8A948F` | Placeholders, disabled text |

### Accent & semantics
| Token | HEX | Use |
|-------|-----|-----|
| `primary` | `#059669` | Focus ring, active nav icon, progress fill, chart series, large income figure (statement band) |
| `primary-hover` | `#047857` | Primary button fill, links and small emerald text — chosen over `#059669` because white/emerald at 14px needs 4.5:1 (5.48:1); hover = same color at 95% opacity |
| `primary-tint` | `#ECFDF5` | Selected nav item, positive chips, progress fill on light track |
| `primary-tint-border` | `#A9E7CE` | Tinted chip borders |
| `danger` | `#DC2626` | Destructive actions, validation errors, overspend |
| `danger-tint` | `#FEF2F2` | Error backgrounds, overspend chip |
| `warning` | `#B45309` | Budget ≥80% used (text), amber tint `#FFFBEB` |

**Rules:** emerald = money in / positive / go. Red = money out / destructive / over budget.
Amber = approaching a limit. Color never carries meaning alone — always pair with text.
No other accent colors enter the codebase.

### Chart series (spending by category)
`#059669` · `#14B8A6` · `#F59E0B` · `#0EA5E9` · `#94A3B8` · `#FB7185`
Ordered by data size; axis/grid lines `#E3E7E1`; axis labels `#586560`; tooltip on white with
border + soft shadow. No 3D, no gradients inside charts, no more than 6 slices/bars then
group the rest as "Other".

## 3. Typography

**Family:** **Geist** (already loaded in `layout.tsx`) for everything — a deliberate choice:
drawn for interfaces, clean at small sizes, strong tabular figures, and not the Inter default.
Geist Mono is reserved for code in developer docs only — never for UI or figures.
*(Optional swap if more character is wanted: Geist for UI, Instrument Sans for page titles —
one line in `layout.tsx`. Decide once, don't mix.)*

Loaded via `next/font/google` in the root layout; fallback `system-ui`.

| Role | Size / line-height | Weight | Notes |
|------|--------------------|--------|-------|
| Display (balance figure) | 40/44 mobile → 56/60 desktop | 600 | `tracking -0.03em`, `tabular-nums` |
| Page title (H1) | 24/32 | 600 | `tracking -0.02em` |
| Panel title (H2) | 15/22 | 600 | e.g. "Recent transactions" |
| Body | 14/22 | 400 | default app text; chat messages 15/24 |
| Label / caption | 13/18 | 500 | `ink-muted`, sentence case — **never ALL CAPS** |
| Table cell | 14/20 | 400 | money columns `tabular-nums`, right-aligned |
| Button | 14/20 | 500 | — |

Measure: chat/text blocks max ~68ch. Line lengths over that are a bug.
Every monetary figure uses `font-variant-numeric: tabular-nums` so columns align.

## 4. Spacing & Radius Systems

**Spacing** — Tailwind's 4px scale only: 4, 8, 12, 16, 20, 24, 32, 48, 64.

- Page horizontal padding: `16px` mobile · `24px` tablet · `32px` desktop
- Page vertical padding: `20px` → `32px`
- Panel padding: `20px` mobile / `24px` desktop
- Gap between panels: `16px` mobile / `24px` desktop
- Within a group (label + value): `4–8px`. Between groups: `24–32px`.
- More space above a heading than below it.

**Radius** — three levels, chosen by hierarchy (never one radius for everything):

| Level | Value | Applies to |
|-------|-------|-----------|
| `radius-sm` | `6px` | Buttons, inputs, selects, chips, tags |
| `radius-md` | `10px` | Cards, panels, table container, dropdowns |
| `radius-lg` | `14px` | Dialogs, sheets, chat bubbles (bubble tail side `4px`) |
| `full` | `9999px` | Avatar, progress tracks, toggle knobs |

**Shadow** — flat by default; panels use a 1px border, not a shadow. Shadow only for elevation:
- `shadow-sm` (dropdown, tooltip): `0 1px 2px rgba(15,28,23,.06)`
- `shadow-lg` (dialog, mobile sheet): `0 16px 40px -12px rgba(15,28,23,.18)`
No colored halos, no hard offset (`4px 4px 0`) shadows.

## 5. Component Guidelines

General rules: one clear primary action per view; secondary actions are outline/ghost;
destructive actions are red outline and always confirmed. Every interactive element has
`hover`, `focus-visible`, `active`, and `disabled` states.

### Buttons
| Variant | Style | Example |
|---------|-------|---------|
| Primary | `bg #047857` (primary-hover), white text, `radius-sm`, h-40px (mobile 44px) | "Add transaction", "Save budget" |
| Secondary | white, `1px #CFD6CE` border, ink text | "Cancel", "Filters" |
| Ghost | transparent, ink-muted → ink on hover | Icon buttons, table row actions |
| Danger | `#DC2626` outline, red text | "Delete" (in confirm dialog: solid red) |
| Icon button | 36×36 (44×44 touch), Lucide icon 16–18px, `aria-label` required | Close, delete |

Loading state: spinner inside the button + `disabled`, label becomes the action in
-progress form ("Saving…"). Never a blank disabled button.

### Inputs
- Height 40px (44px mobile), `radius-sm`, white fill, `1px #CFD6CE`.
- Focus: border `#059669` + ring `0 0 0 3px #ECFDF5`.
- Error: border `#DC2626`, message below in 13px red **with an icon**, `aria-invalid` + `aria-describedby`.
- Label always above the field (13px, `ink-muted`), placeholder is a hint not a label.
- Money input: currency symbol prefix, `inputMode="decimal"`, accepts `0.00`.

### Cards / Panels
White surface, `1px #E3E7E1`, `radius-md`, padding 20–24px. **No nested cards** — a panel
contains rows, charts, or tables directly. Heading row: title left, action/period selector right.

### Tables
Container: white, border, `radius-md`, `overflow-hidden`. Header row `surface-muted`,
13px/500 `ink-muted`. Rows 44–48px with `1px` bottom hairlines; hover `#F6F7F5`. Money columns
right-aligned + `tabular-nums`; income emerald, expense ink (with a `+/−` sign so color isn't
the only cue). Row action: ghost delete icon revealed on hover **and always keyboard-reachable**.
Mobile: table restructures to stacked rows (not horizontal scrolling) for ≤5 columns.

### Dialogs & sheets
Use for confirmations and short forms only (delete confirmation, add transaction on mobile).
`radius-lg`, backdrop `rgba(15,28,23,.45)`, title 16/600, actions right-aligned
(Cancel secondary / confirm primary or danger). Escape closes; focus trapped; focus returns
to the trigger. On mobile, dialogs become bottom sheets (full-width, rounded top).

### Progress (budget)
Track `#EFF1EE`, fill emerald `#059669` (≥80% → amber `#B45309`, over 100% → red `#DC2626`),
height 8px, `radius-full`. Percentage + remaining amount written in text beside it — the bar is
never the only signal.

## 6. Page Layouts

Shell (all authenticated pages):

```
┌────────────┬──────────────────────────────────────────┐
│  Finora    │  PageHeader: title + primary action       │
│  ────────  │ ─────────────────────────────────────────  │
│  Dashboard │                                          │
│  Transact. │  page content                            │
│  Budget    │                                          │
│  Advisor   │                                          │
│  Settings  │                                          │
│            │                                          │
│  [avatar]  │                                          │
└────────────┴──────────────────────────────────────────┘
 248px rail    fluid, max-width 1200px, centered beyond 1440px
```

### Dashboard
1. **Statement band** (full width): Income · Expenses · Balance in one white panel, hairline
   separators, figures in display type on a shared baseline. Period label ("November") top-right.
2. **Two columns (7/5)**: spending chart panel (bar chart, current month by category) |
   budget panel (progress + remaining, link to Budget).
3. **Recent transactions** panel: 6 rows + "View all" link.
   Order of importance: money first, chart second, list third.

### Transactions
Header: title + primary "Add transaction" button.
1. Filter row: category select, date-range (from/to), clear-filters ghost button.
2. Table panel (full width): date · description · category · type · amount · delete.
3. Add/Edit lives in a side sheet (desktop right, mobile bottom sheet).
   Empty state: one line + a primary CTA ("No transactions yet — add your first one").

### Monthly Budget
Centered column (max 720px): month selector → budget form (if unset: single input + "Set
budget") → if set: **budget panel** with total / spent / remaining in statement-band style,
progress bar beneath, overspend state in red with plain text ("X over budget" — currency
symbol from the single currency constant, assumption A-1).

### AI Advisor (chat)
Three regions: `PageHeader` → scrollable message area (max-width 720px, centered) → sticky
input bar. User messages: emerald tint, right-aligned. Assistant: white with border,
left-aligned. Assistant answers use short paragraphs and bullet lists (renderer supports
bold + lists only). Thin disclaimer line under the input ("Finora gives educational guidance,
not regulated investment advice."). Loading: three-dot typing indicator. Error: inline red
banner above the input with "Retry", preserving the typed message.

### Settings
Single column (max 640px): Profile panel (name, email read-only, "Save changes") →
Preferences panel (active AI provider, currency — read-only displays) → Account panel
(log out, red outline). Generous spacing, no charts.

### Auth pages (login/signup)
Centered card (max 380px) on canvas: wordmark, title, form, link to the other page. No sidebar.

## 7. Responsive Behavior

| Breakpoint | Layout changes |
|------------|----------------|
| <640px | Sidebar → top bar with hamburger + slide-over nav; statement band stacks to rows; dashboard columns stack; tables → stacked rows; forms in bottom sheets; tap targets ≥44px |
| 640–1023px | Same nav model, two-column dashboard allowed where it fits (chart full width if not) |
| ≥1024px | Persistent 248px sidebar; full two-column dashboard; side sheets |
| ≥1440px | Content caps at 1200px, extra margin only — never stretch chart panels edge-to-edge |

Test every page at **360px, 768px, 1440px** before calling it done.

## 8. State Design (required on every data view)

- **Loading:** skeleton rows/blocks matching the final layout's size (no layout shift); chat
  uses a typing indicator. Never a bare spinner on a full page.
- **Empty:** one sentence stating what will appear + one primary action. No illustrations of
  nothing, no "No data".
- **Error:** plain-language message + retry action; keep user-entered data. Never a blank screen.
- **Success:** optimistic row appears immediately; on failure, revert and show an inline error
  toast/banner.
- **Overspend / warning:** red text + icon + bar color change; explained in words.

## 9. Accessibility Requirements

- Contrast: body text ≥4.5:1, large text ≥3:1 (verify `ink-muted` on white).
- Keyboard: everything reachable in logical order; visible focus ring (`2px #059669`, 2px offset);
  no focus traps except intentional dialog traps.
- Semantic HTML: real `<table>`, `<label>`, `<button>`, headings in order (h1 → h2).
- Forms: every field labelled, errors associated via `aria-describedby`, status messages
  `aria-live="polite"`.
- Charts: text summary beside/below ("Food was your largest category: $312").
- Motion: respect `prefers-reduced-motion`; transitions ≤150ms, hover/press feedback only —
  no entrance animations on scroll, no parallax.
- Touch: ≥44×44px targets on mobile.

## 10. Interaction Guidelines

- Hover 120ms, press 80ms; ease-out. No bounce, no spring.
- Delete always requires confirmation (dialog naming the item).
- Filters apply immediately; "Clear" restores defaults.
- Unsaved form close triggers a confirm only if the form is dirty.
- Number transitions: never animate figures through fake intermediate values.
- Exactly **one** authored animation in the whole app: the budget progress bar filling on
  load. Everything else is state feedback.

## 11. Explicitly Banned (avoid generic AI-dashboard look)

Gradient text · glassmorphism/blur decoration · emoji as icons (Lucide only) ·
ALL-CAPS eyebrow labels above headings · numbered section labels (01/02) ·
grid of identical icon+title+text cards · same radius on everything ·
dark mode or dark hero · charts with gradients/3D · decorative stock imagery ·
more than one accent color · nested cards · horizontal scroll on mobile.
