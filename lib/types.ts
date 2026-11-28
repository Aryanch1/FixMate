/** FixMate types — repair guides, categories, history, profile. */

export type Category = 'plumbing' | 'furniture' | 'electronics' | 'appliance' | 'bike' | 'home';

export const CATEGORIES: { key: Category; label: string; icon: string; blurb: string }[] = [
  { key: 'plumbing', label: 'Plumbing', icon: '🚰', blurb: 'Taps, toilets, leaks' },
  { key: 'furniture', label: 'Furniture', icon: '🪑', blurb: 'Chairs, tables, drawers' },
  { key: 'electronics', label: 'Electronics', icon: '📱', blurb: 'Phones, lamps, cables' },
  { key: 'appliance', label: 'Appliance', icon: '🧺', blurb: 'Washers, fridges, fans' },
  { key: 'bike', label: 'Bike', icon: '🚲', blurb: 'Chains, brakes, tyres' },
  { key: 'home', label: 'Home', icon: '🏠', blurb: 'Doors, walls, hinges' },
];

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/** Wrench count for a difficulty: Easy 1, Medium 2, Hard 3. */
export function difficultyWrenches(difficulty: Difficulty): number {
  return difficulty === 'Easy' ? 1 : difficulty === 'Medium' ? 2 : 3;
}

export type PhotoKey = 'demo-faucet' | 'demo-chair' | 'demo-phone' | 'demo-bike';

export const PHOTO_KEYS: PhotoKey[] = ['demo-faucet', 'demo-chair', 'demo-phone', 'demo-bike'];

export interface RepairGuide {
  id: string;
  title: string;
  /** Short plain-language description of what is broken. */
  description: string;
  category: Category;
  /** Likely cause, in plain language. */
  cause: string;
  difficulty: Difficulty;
  /** Estimated time, e.g. "20 min". */
  time: string;
  tools: string[];
  parts: string[];
  /** Numbered repair steps, in order. */
  steps: string[];
  /** Safety warnings shown up front, before any step. */
  safety: string[];
  /** True when the fix is beyond a safe DIY job — show the pro card. */
  callAPro: boolean;
  /** Short reason for the pro recommendation, when callAPro is true. */
  proReason: string | null;
  /** Local demo photo key, or a picked photo URI (data URI / file URI). */
  photoKey: PhotoKey | null;
  photoUri: string | null;
  isDemo: boolean;
  /** True when this guide came from the on-device demo generator. */
  demoGenerated: boolean;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  at: number;
  guideId: string;
  title: string;
  category: Category;
}

export interface UserProfile {
  uid: string;
  name: string | null;
  email: string | null;
  photo: string | null;
  provider: string | null;
}
