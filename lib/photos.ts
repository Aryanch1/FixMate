import type { PhotoKey } from './types';

/**
 * Demo repair photos, shipped in the app (assets/demo-*.jpg).
 *
 * Exact files, one per subject:
 * - assets/demo-faucet.jpg (leaky faucet)
 * - assets/demo-chair.jpg (wobbly wooden chair)
 * - assets/demo-phone.jpg (cracked phone)
 * - assets/demo-bike.jpg (bicycle chain)
 *
 * The gradient tile fallback remains for any photo whose file is ever
 * absent (never a broken image, never a failed build).
 */
const DEMO_PHOTOS: Partial<Record<PhotoKey, number>> = {
  'demo-faucet': require('../assets/demo-faucet.jpg'),
  'demo-chair': require('../assets/demo-chair.jpg'),
  'demo-phone': require('../assets/demo-phone.jpg'),
  'demo-bike': require('../assets/demo-bike.jpg'),
};

/** Gradient tile colours per photo, used when the photo file is absent. */
export const PHOTO_GRADIENTS: Record<PhotoKey, [string, string]> = {
  'demo-faucet': ['#0EA5E9', '#1F2937'],
  'demo-chair': ['#B45309', '#92400E'],
  'demo-phone': ['#475569', '#111827'],
  'demo-bike': ['#EA580C', '#1F2937'],
};

/** Short label shown on a gradient fallback tile. */
export const PHOTO_LABELS: Record<PhotoKey, string> = {
  'demo-faucet': 'Leaky faucet',
  'demo-chair': 'Wobbly chair',
  'demo-phone': 'Cracked phone',
  'demo-bike': 'Bike chain',
};

/** Bundled image source for a demo photo key, or null when the file is absent. */
export function demoPhotoSource(photoKey: PhotoKey): number | null {
  return DEMO_PHOTOS[photoKey] ?? null;
}
