import { useWindowDimensions } from 'react-native';

/**
 * FixMate design tokens — one consistent system for the whole app.
 *
 * Identity: "workbench". Deep slate ink (#1F2937) is the primary,
 * safety orange (#EA580C) the one strong theme colour, steel
 * blue-grey (#64748B) the accent, on warm off-white paper (#FAF7F2).
 * No indigo, no violet, no photo hero, no stories rail, no bottom tab
 * bar — deliberately unlike Orbit's night-sky indigo/violet world.
 * Navigation is top segmented tabs (Diagnose | My Repairs | Guides)
 * with a slim left rail at >=840dp. Home leads with a big typographic
 * hero ("What's broken?") plus a describe/photo input card, a
 * category chip grid and "Popular fixes" job cards with wrench pills
 * (1–3 wrenches) and time chips. Chakra Petch (700) is the display
 * face — deliberately different from Unbounded (Orbit), Fredoka
 * (PetPal), Plus Jakarta Sans (BillBeacon), Bitter (RecycleRight),
 * Outfit (SkillSwapLocal), Sora, Fraunces, Bricolage Grotesque,
 * Archivo, Space Grotesk, DM Serif Display, Bebas Neue and Lora.
 */

export const palette = {
  // Brand — deep slate ink.
  primary: '#1F2937',
  primaryDeep: '#111827',
  primaryLight: '#374151',
  primarySoft: '#E5E7EB',
  primaryPale: '#F3F4F6',
  // Safety orange — the one accent, for key CTAs and warnings.
  orange: '#EA580C',
  orangeDeep: '#C2410C',
  orangeSoft: '#FFEDD5',
  orangePale: '#FFF7ED',
  // Steel blue-grey — secondary accent for chips and numbers.
  steel: '#64748B',
  steelDeep: '#475569',
  steelSoft: '#E2E8F0',
  // Status colors.
  easy: '#15803D',
  easySoft: '#DCFCE7',
  medium: '#B45309',
  mediumSoft: '#FEF3C7',
  hard: '#B91C1C',
  hardSoft: '#FEE2E2',
  done: '#15803D',
  doneSoft: '#DCFCE7',
  // Ground — warm off-white paper.
  ground: '#FAF7F2',
  // Neutrals (warm tinted so the whole UI feels one family).
  ink: '#1F2937',
  body: '#4B5563',
  muted: '#9CA3AF',
  line: 'rgba(31, 41, 55, 0.12)',
  surface: '#FFFFFF',
  glass: 'rgba(255, 255, 255, 0.62)',
  glassStrong: 'rgba(255, 255, 255, 0.88)',
  sheet: 'rgba(255, 255, 255, 0.94)',
  // Workbench background stops — paper, warm tint, orange tint.
  aurora: ['#FAF7F2', '#FFF7ED', '#FFEDD5'] as const,
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  error: '#B91C1C',
  errorSoft: '#FEE2E2',
  success: '#15803D',
  successSoft: '#DCFCE7',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 12,
  md: 18,
  card: 30,
  sheet: 38,
  pill: 999,
  input: 24,
} as const;

/**
 * Display typeface — Chakra Petch (bundled via
 * @expo-google-fonts/chakra-petch, loaded in app/_layout.tsx).
 * Used for headlines, screen titles and big numbers; body text stays
 * on the system font.
 */
export const font = {
  display: 'ChakraPetch_700Bold',
  bold: 'ChakraPetch_700Bold',
} as const;

export const type = {
  display: { fontFamily: font.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 44, lineHeight: 48, letterSpacing: -0.3 },
  title: { fontFamily: font.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;

export const shadows = {
  card: {
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 6,
  },
  glow: {
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  orangeGlow: {
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 8,
  },
  float: {
    shadowColor: '#1F2937',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';

export interface Responsive {
  breakpoint: Breakpoint;
  width: number;
  /** Max width for the centered content column. */
  contentMaxWidth: number;
  /** Horizontal page padding. */
  pad: number;
  /** Columns for card grids. */
  columns: number;
  /** Two-pane list + detail layout (foldable unfolded / tablet / desktop). */
  twoPane: boolean;
  display: typeof type.display | typeof type.displayWide;
}

export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) {
    return {
      breakpoint: 'compact',
      width,
      contentMaxWidth: width,
      pad: 20,
      columns: 1,
      twoPane: false,
      display: type.display,
    };
  }
  if (width < 840) {
    return {
      breakpoint: 'medium',
      width,
      contentMaxWidth: 640,
      pad: 28,
      columns: 1,
      twoPane: false,
      display: type.displayWide,
    };
  }
  if (width < 1280) {
    return {
      breakpoint: 'wide',
      width,
      contentMaxWidth: 1024,
      pad: 32,
      columns: 2,
      twoPane: true,
      display: type.displayWide,
    };
  }
  return {
    breakpoint: 'desktop',
    width,
    contentMaxWidth: 1120,
    pad: 40,
    columns: 3,
    twoPane: true,
    display: type.displayWide,
  };
}
