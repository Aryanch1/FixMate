import Constants from 'expo-constants';

/**
 * FixMate runtime config.
 *
 * Repair guides come from the Python serverless backend:
 * POST /api/fix. On native, EXPO_PUBLIC_API_URL is the deployed
 * origin; on web the app calls the same-origin /api path. When no
 * endpoint answers, the app falls back to its on-device demo guide
 * generator (lib/demoai.ts) and labels the guide DEMO — guides are
 * always available either way, and nothing is ever presented as
 * live when it is not.
 *
 * No key ever lives in this file or in app code; any key is
 * server-side only in the backend.
 */

/** Deployed backend origin for native, or '' to use same-origin /api on web. */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');

/**
 * Set to true once the Firebase project for FixMate exists and the values
 * in lib/firebase.ts / lib/firebase.native.ts are the real web config.
 * No project exists yet (2026-11-28) — TODO-FIXMATE placeholders in both
 * files; wiring is a publish step. Aryan stopped Firebase work on
 * 2026-11-27 and the account already has 11 Firebase projects (the
 * limit), so creating one is blocked until an unused project is deleted.
 * Until then the app runs in local/guest mode with the full accounts
 * screens ready in code.
 */
export const firebaseConfigured = false;

/** 'live' when the /api/fix endpoint answers, 'demo' while the on-device generator is used. */
export const geminiMode: 'live' | 'demo' = 'demo';

/** App name and version — read from app.json, the single version source. */
export const appName: string = Constants.expoConfig?.name ?? 'FixMate';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';

/** Figma design file for FixMate. */
export const figmaUrl = 'https://www.figma.com/design/aim4iDmdulbAgefDEoPU7w';
