# FixMate — Fix it yourself, safely

FixMate is an AI repair helper for broken household things. Describe what is
broken (or snap a photo) and get a safe, step-by-step repair guide: likely
cause, difficulty, estimated time, tools needed, parts needed, numbered steps,
safety warnings up front, and a clear "call a pro instead" threshold.

Fixing things instead of throwing them away saves money and keeps usable
things out of landfill.

## Who it helps

Anyone with a leaky faucet, a wobbly chair, a cracked phone screen, a
squeaky bike, a running toilet or a flickering lamp — and no idea where to
start, or whether the fix is safe to try at home.

## Features

- **Diagnose** — describe the problem in plain words, pick a category
  (Plumbing, Furniture, Electronics, Appliance, Bike, Home), add a photo.
- **Safe repair guides** — likely cause, difficulty (1–3 wrenches), time,
  tools and parts as pill chips, numbered steps you tick off, and a safety
  banner on every guide. Gas lines and electrical-panel work always route
  to "call a pro" — never DIY steps.
- **Call-a-pro threshold** — Hard jobs show a pro card with the reason.
- **My Repairs** — history of guides you opened, one-tap re-use, clear
  history control in Settings.
- **Guides library** — every saved and demo guide, filterable by category.
- **Accounts** — Welcome gate (Continue with Google, Create account,
  Log in with Forgot password, Continue without an account as a guest for
  this visit only), profile editor, per-user data under `users/{uid}`.
- **Demo mode, honestly labelled** — 6 seeded demo fixes (leaky faucet,
  wobbly chair, cracked phone screen, bike chain, running toilet,
  flickering lamp) and an on-device demo guide generator when the live
  service is not configured. DEMO badges everywhere it applies.
- **Safety first, not a substitute for a professional** — the disclaimer
  appears on every guide screen.

## Live web app

Live link coming soon (Vercel deploy is a publish step).

## Design

Figma file: https://www.figma.com/design/aim4iDmdulbAgefDEoPU7w — "FixMate — Daily App"
(file created; Tokens & Components page landed with 4 color swatches, Chakra
Petch specimens and 4 components, but the 8 screen frames were blocked by the
Figma MCP Starter-plan tool-call limit — the Screens page exists but is empty;
DESIGN.md is the source of truth)

Workbench identity: deep slate ink `#1F2937`, safety orange `#EA580C`,
steel blue-grey `#64748B`, warm off-white paper `#FAF7F2`. Chakra Petch
display type, top segmented tabs, slim left rail on wide screens, big
typographic hero, wrench pull-to-refresh, two-layer frosted glass, spring
physics throughout. See [DESIGN.md](./DESIGN.md).

## Tech stack

- React Native + Expo SDK 58 + TypeScript (one codebase: Android, iOS, web)
- Python serverless backend (`api/fix.py`) calling Gemini
  `gemini-3.5-flash-lite` via the OpenAI-compatible endpoint, key held
  server-side only in `GEMINI_API_KEY`
- Firebase Authentication + Firestore (accounts system in code; project
  wiring is a publish step)
- react-native-reanimated, react-native-gesture-handler, expo-blur,
  expo-haptics, expo-linear-gradient, expo-image-picker

## Run it

```bash
npm install
npm run typecheck   # tsc --noEmit
npm run lint
npm run web         # Expo web dev server
npx expo export --platform web      # static web build -> dist/
npx expo export --platform android  # Android bundle check
```

On Android/iOS, run with Expo Go (`npm run android` / `npm run ios`).
The Python backend deploys as a Vercel serverless function; locally the
app uses its on-device demo guide generator (labelled DEMO).

Set `GEMINI_API_KEY` in the Vercel project (server-side only) to enable
live guides. Never put a key in app code or the repo.

## License

MIT License — Copyright (c) 2026 Aryanmouli Cherupalli
