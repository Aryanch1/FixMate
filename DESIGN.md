# FixMate — Design

**Figma file:** https://www.figma.com/design/aim4iDmdulbAgefDEoPU7w — "FixMate — Daily App"
(file created; the Tokens & Components page landed — 4 color swatches, Chakra
Petch type specimens, 4 components — but the 8 screen frames were blocked by
the Figma MCP Starter-plan tool-call limit, so the Screens page is empty and
this document is the source of truth).

**Identity: "workbench".** A repair bench, not a social feed. Deep slate ink
`#1F2937` + safety orange `#EA580C` (the one strong theme colour) + steel
blue-grey `#64748B` on warm off-white paper `#FAF7F2`. Chakra Petch 700 is
the display face — techy, workshop-fitting, and never used by an earlier app.

**Deliberately unlike Orbit (app #14):** no indigo, no violet, no photo hero,
no stories rail, no bottom tab bar, no floating glass pill tab bar, no photo
cards, no satellite refresh. Navigation is top segmented tabs (Diagnose |
My Repairs | Guides) with a slim left rail at >=840dp. Home leads with a big
typographic hero ("What's broken?") plus a describe/photo input card, a
category chip grid and "Popular fixes" job cards with wrench pills and time
chips. Detail screens are full-screen takeovers with a big orange safety
banner header and numbered step cards.

## Tokens

- **Colour:** primary slate `#1F2937`, deep `#111827`, soft `#E5E7EB`;
  orange `#EA580C` / deep `#C2410C` / soft `#FFEDD5` / pale `#FFF7ED`;
  steel `#64748B` / deep `#475569` / soft `#E2E8F0`; ground paper `#FAF7F2`;
  ink `#1F2937`, body `#4B5563`, muted `#9CA3AF`, line `rgba(31,41,55,0.12)`.
  Difficulty colours: Easy green `#15803D`, Medium amber `#B45309`,
  Hard red `#B91C1C`.
- **Type:** Chakra Petch 700 display 34/44, title 22, subtitle 17, body 15,
  caption 12, label 11 (uppercase, letterspaced). Body stays system font.
- **Shape:** cards 30px, sheets 38px top radius, pills fully round, inputs
  24px. 8-point spacing grid.
- **Shadows:** soft card shadow + orange glow on the primary CTA.
- **Glass:** EVERY frosted surface is two-layer — outer view carries
  background + shadow, inner `overflow: hidden` view clips the expo-blur
  layer (a bare BlurView paints a hard white plate on Android).
- **Buttons:** gradient orange primary with glow, spring press to ~0.95
  with overshoot, haptic tap on primary actions, chips pop on select,
  animated bouncing-dots loading states.

## Screen inventory (full flow)

1. **Splash** — slate screen, orange wrench mark, Chakra Petch wordmark.
2. **Welcome (accounts gate)** — four ways in: Continue with Google,
   Create account (name + email + password + confirm, match check),
   Log in (email/password + Forgot password reset email), Continue without
   an account (guest, per-visit only). Error and notice states inline.
3. **Home / Diagnose** — typographic hero, stats row (guides ready /
   repairs tried / demo fixes), diagnose input card, category chip grid,
   photo picker, "Get my fix" CTA, suggested descriptions, Popular fixes
   job cards, wrench pull-to-refresh, footer with sign-in state + Help link.
4. **Guide result / detail (full-screen takeover)** — photo or gradient
   tile, title + DEMO/LIVE badge, difficulty wrench pills + time chip,
   orange safety banner, likely-cause card, tools/parts pill chips,
   numbered step cards (tap to tick off), completion celebration, "Call a
   pro" card when Hard or gas/electrical-panel, disclaimer footer.
5. **My Repairs (history)** — history rows with wrench tiles, time-ago,
   tap to re-open the guide, clear-history control.
6. **Guides library** — all guides, category filter chips, job cards.
7. **Settings** — profile (photo, name, email, sign-in method, password
   reset, sign out), demo-data toggle/clear, history view/clear, About
   (version read from app.json, the single version source).
8. **Help** — Diagnose, Safety first, Call a pro, Guides, My Repairs,
   Accounts, Why fix it.
9. **Empty states** — no guides, no history, guide not found (each with a
   next step). **Error states** — diagnose input too short, guide fetch
   failure (inline message, never a frozen screen). **Loading states** —
   bouncing dots on the CTA, skeleton-free (content is local-first).

## Transition / animation plan

- **App open:** splash holds on slate until Chakra Petch loads, then the
  gate decides (authStateReady first — never mark auth-ready on the first
  onAuthStateChanged callback).
- **Welcome → Home:** slide from right; form modes cross-fade in place.
- **Home → Guide detail:** slide from right, full-screen takeover; photo
  fades in, title + safety banner rise with a spring stagger.
- **Step tap:** spring scale to 0.95 + haptic; the step number flips to a
  green check and the text strikes through; completing all steps springs
  the celebration card in.
- **Chip select:** pop (scale bounce 1.12 → 1.0).
- **Tab change (top segmented tabs):** active pill slides via layout
  change; content cards re-enter with a stagger.
- **Pull-to-refresh:** a wrench drops in and screws itself in as the
  finger pulls (scrubbed by distance via Reanimated); past the threshold,
  release spins the wrench while the list refreshes, then cards re-enter
  with a stagger. On web the same animation plays from the header Refresh
  button.
- **Press states everywhere:** spring scale ~0.95 with overshoot settle,
  glow tightening on press, background brightening on glass buttons.

## Responsive

Breakpoints: <600 single column, 600–840 wider cap, >=840 two-pane
(list + detail) with a slim left rail, >=1280 centred shell (max 1120).
Grids 1 → 2 → 3 columns. No horizontal scroll, no clipped text at any
width. Widths checked statically: 360 / 390 / 430 / 600 / 840 / 1024 /
1440 (live-browser check deferred to publish).

## Self-check (honest scores, vs Orbit)

| Screen | Quality (8 rules in DESIGN_REFERENCE.md) | Distinctness vs Orbit |
|---|---|---|
| Splash | 8/10 — slate + orange wrench, clean | 10/10 — no indigo/violet, no rings |
| Welcome | 8/10 — same four-way gate, workbench styling | 9/10 — wrench mark, orange, no planet |
| Diagnose home | 9/10 — bold display hero, restrained layout, pill micro-components, big numbers | 10/10 — typographic hero, no photo hero, no stories rail, no bottom tabs |
| Guide detail | 9/10 — safety banner header, numbered step cards, pill chips | 10/10 — takeover, not a photo post |
| My Repairs | 8/10 — clean rows, wrench tiles | 9/10 — ledger-like, no feed |
| Guides library | 8/10 — filter chips, job cards | 9/10 — category-led, no photo grid |
| Settings | 8/10 — same proven structure, workbench tokens | 9/10 — orange/steel, no violet |
| Help | 8/10 — clear cards, one idea each | 9/10 — safety-led copy |

Overall: quality 8–9/10, distinctness 9–10/10 vs Orbit. No screen could be
mistaken for Orbit's feed: the palette, navigation, hero treatment and
refresh motif are all different by construction.
