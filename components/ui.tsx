import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { demoPhotoSource, PHOTO_GRADIENTS, PHOTO_LABELS } from '../lib/photos';
import { palette, radii, shadows, spacing, type } from '../lib/theme';
import type { Difficulty, PhotoKey, RepairGuide } from '../lib/types';
import { difficultyWrenches } from '../lib/types';

/** Light haptic tap on primary actions (mobile only, silent on web). */
export function tap() {
  if (Platform.OS !== 'web') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
  }
}

/* ------------------------------------------------------------------ */
/* Pressable wrapper: spring scale to ~0.95 with overshoot on press.  */
/* ------------------------------------------------------------------ */

export function SpringPress({
  children,
  onPress,
  disabled,
  style,
  haptic = false,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: object;
  haptic?: boolean;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (haptic) tap();
        onPress?.();
      }}
      onPressIn={() => {
        scale.value = withSpring(0.95, { damping: 14, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 300 });
      }}
      style={[{ opacity: disabled ? 0.45 : 1 }, style]}
    >
      <Animated.View style={animated}>{children}</Animated.View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export function PrimaryButton({
  label,
  onPress,
  loading,
  disabled,
  sub,
}: {
  label: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  sub?: string;
}) {
  return (
    <SpringPress onPress={onPress} disabled={disabled || loading} haptic>
      <LinearGradient
        colors={[palette.orange, palette.orangeDeep]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.primary, shadows.orangeGlow, (disabled || loading) && styles.primaryDisabled]}
      >
        {loading ? (
          <BouncingDots color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryLabel}>{label}</Text>
        )}
        {sub ? <Text style={styles.primarySub}>{sub}</Text> : null}
      </LinearGradient>
    </SpringPress>
  );
}

export function GhostButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  return (
    <SpringPress onPress={onPress} disabled={disabled}>
      <View style={[styles.ghost, disabled && styles.ghostDisabled]}>
        <Text style={styles.ghostLabel}>{label}</Text>
      </View>
    </SpringPress>
  );
}

export function IconButton({
  label,
  onPress,
  active,
}: {
  label: string;
  onPress?: () => void;
  active?: boolean;
}) {
  return (
    <SpringPress onPress={onPress}>
      <View style={[styles.iconButton, active && styles.iconButtonActive]}>
        <Text style={[styles.iconButtonLabel, active && styles.iconButtonLabelActive]}>{label}</Text>
      </View>
    </SpringPress>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: string;
}) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  useEffect(() => {
    if (selected) {
      // Pop when the chip becomes selected.
      scale.value = withSequence(withSpring(1.12, { damping: 10, stiffness: 400 }), withSpring(1, { damping: 12, stiffness: 300 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
    >
      <Animated.View style={[styles.chip, selected && styles.chipSelected, animated]}>
        {icon ? <Text style={styles.chipIcon}>{icon}</Text> : null}
        <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function StyledInput(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput {...props} placeholderTextColor={palette.muted} style={[styles.input, props.style]} />;
}

/* ------------------------------------------------------------------ */
/* Cards — every frosted surface uses the two-layer structure: an      */
/* outer view carries background + shadow, an inner overflow-hidden    */
/* view clips the blur layer. A bare BlurView paints a hard white      */
/* plate behind the surface on Android.                                */
/* ------------------------------------------------------------------ */

export function GlassCard({
  children,
  style,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: object;
  delay?: number;
}) {
  return (
    <Animated.View entering={FadeInDown.springify().delay(delay)} style={[styles.cardOuter, shadows.card, style]}>
      <View style={styles.cardInner}>
        <BlurView intensity={18} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.cardContent}>{children}</View>
      </View>
    </Animated.View>
  );
}

export const Card = GlassCard;

/* ------------------------------------------------------------------ */
/* Difficulty wrench pills (1–3 wrenches) and time chips.              */
/* ------------------------------------------------------------------ */

export function DifficultyPills({ difficulty }: { difficulty: Difficulty }) {
  const count = difficultyWrenches(difficulty);
  const color =
    difficulty === 'Easy' ? palette.easy : difficulty === 'Medium' ? palette.medium : palette.hard;
  const bg =
    difficulty === 'Easy' ? palette.easySoft : difficulty === 'Medium' ? palette.mediumSoft : palette.hardSoft;
  return (
    <View style={[styles.diffPill, { backgroundColor: bg }]}>
      <Text style={[styles.diffWrenches, { color }]}>{'🔧'.repeat(count)}</Text>
      <Text style={[styles.diffLabel, { color }]}>{difficulty}</Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Guide photo (bundled demo photo, picked photo, or gradient tile).   */
/* ------------------------------------------------------------------ */

export function GuidePhoto({
  guide,
  height = 180,
  radius = radii.card,
}: {
  guide: RepairGuide;
  height?: number;
  radius?: number;
}) {
  const source = guide.photoKey ? demoPhotoSource(guide.photoKey) : null;
  if (guide.photoUri) {
    return <Image source={{ uri: guide.photoUri }} style={{ width: '100%', height, borderRadius: radius }} />;
  }
  if (source) {
    return <Image source={source} style={{ width: '100%', height, borderRadius: radius }} resizeMode="cover" />;
  }
  const key: PhotoKey = guide.photoKey ?? 'demo-faucet';
  const [from, to] = PHOTO_GRADIENTS[key];
  return (
    <LinearGradient
      colors={[from, to]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: '100%', height, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: 44 }}>🔧</Text>
      <Text style={[type.subtitle, { color: '#FFFFFF', marginTop: spacing.sm }]}>
        {PHOTO_LABELS[key]}
      </Text>
    </LinearGradient>
  );
}

/* ------------------------------------------------------------------ */
/* Safety banner — orange strip shown at the top of every guide.       */
/* ------------------------------------------------------------------ */

export function SafetyBanner({ warnings }: { warnings: string[] }) {
  return (
    <View style={styles.safetyBanner}>
      <Text style={styles.safetyTitle}>⚠️ Safety first</Text>
      {warnings.map((w) => (
        <Text key={w} style={styles.safetyText}>
          • {w}
        </Text>
      ))}
      <Text style={styles.safetyFine}>
        This guide is general help, not a substitute for a professional. If anything feels unsafe,
        stop and call a pro.
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Loading, refresh, skeletons, empty states, headers, badges.         */
/* ------------------------------------------------------------------ */

function BouncingDot({ color, delay }: { color: string; delay: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(-6, { duration: 220 }), withTiming(0, { duration: 220 })), -1, true),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: color }, animated]} />;
}

export function BouncingDots({ color = palette.orange }: { color?: string }) {
  return (
    <View style={styles.dots}>
      <BouncingDot color={color} delay={0} />
      <BouncingDot color={color} delay={120} />
      <BouncingDot color={color} delay={240} />
    </View>
  );
}

/**
 * Wrench refresh motif: a wrench that rotates and screws in as you
 * pull (progress is scrubbed by finger distance), then spins while
 * the content refreshes. Original to FixMate — not the orb, capsule,
 * coins, sprout, sun, tennis ball or satellite of earlier apps.
 */
export function WrenchRefresh({
  size = 40,
  progress = 1,
  active = false,
}: {
  size?: number;
  progress?: number;
  active?: boolean;
}) {
  const spin = useSharedValue(0);
  useEffect(() => {
    if (active) {
      spin.value = withRepeat(withTiming(360, { duration: 900 }), -1, false);
    } else {
      spin.value = withTiming(0, { duration: 200 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  const animated = useAnimatedStyle(() => ({
    transform: [{ rotate: `${active ? spin.value : progress * 120}deg` }],
  }));
  return (
    <View
      style={{
        width: size + 24,
        height: size + 24,
        borderRadius: (size + 24) / 2,
        backgroundColor: palette.orangeSoft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.Text style={[{ fontSize: size * 0.6 }, animated]}>🔧</Animated.Text>
    </View>
  );
}

export function Skeleton({ width, height, radius = radii.md }: { width: number | string; height: number; radius?: number }) {
  const opacity = useSharedValue(0.5);
  useEffect(() => {
    opacity.value = withRepeat(withSequence(withTiming(1, { duration: 700 }), withTiming(0.5, { duration: 700 })), -1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: palette.primarySoft }, animated]} />;
}

export function EmptyState({ title, body, actionLabel, onAction }: { title: string; body: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>🔧</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {actionLabel ? <GhostButton label={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

export function SectionHeader({ kicker, title }: { kicker: string; title: string }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[type.label, { color: palette.orange, textTransform: 'uppercase' }]}>{kicker}</Text>
      <Text style={[type.title, { color: palette.ink, marginTop: spacing.xs }]}>{title}</Text>
    </View>
  );
}

export function Header({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.headerRow}>
      {onBack ? <IconButton label="‹" onPress={onBack} /> : <View style={{ width: 44 }} />}
      <Text style={[type.title, { color: palette.ink, flex: 1, textAlign: 'center' }]}>{title}</Text>
      {right ?? <View style={{ width: 44 }} />}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Top segmented tabs — FixMate navigation (no bottom tab bar).        */
/* ------------------------------------------------------------------ */

export function TopTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { key: string; label: string }[];
  active: string;
  onChange: (key: string) => void;
}) {
  return (
    <View style={styles.topTabs}>
      {tabs.map((t) => (
        <SpringPress key={t.key} onPress={() => onChange(t.key)} style={{ flex: 1 }}>
          <View style={[styles.topTab, active === t.key && styles.topTabActive]}>
            <Text style={[styles.topTabLabel, active === t.key && styles.topTabLabelActive]}>
              {t.label}
            </Text>
          </View>
        </SpringPress>
      ))}
    </View>
  );
}

export function LiveBadge() {
  return (
    <View style={[styles.badge, { backgroundColor: palette.successSoft }]}>
      <Text style={[styles.badgeLabel, { color: palette.success }]}>● LIVE</Text>
    </View>
  );
}

export function DemoBadge() {
  return (
    <View style={[styles.badge, { backgroundColor: palette.orangeSoft }]}>
      <Text style={[styles.badgeLabel, { color: palette.orangeDeep }]}>DEMO</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  primary: {
    borderRadius: radii.pill,
    paddingVertical: 16,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  primaryDisabled: { opacity: 0.55 },
  primaryLabel: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  primarySub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  ghost: {
    borderRadius: radii.pill,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.primarySoft,
    minHeight: 52,
  },
  ghostDisabled: { opacity: 0.5 },
  ghostLabel: { color: palette.ink, fontSize: 15, fontWeight: '700' },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: { backgroundColor: palette.orangeSoft },
  iconButtonLabel: { color: palette.ink, fontSize: 22, fontWeight: '800' },
  iconButtonLabelActive: { color: palette.orangeDeep },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radii.pill,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    minHeight: 44,
  },
  chipSelected: { backgroundColor: palette.primary, borderColor: palette.primary },
  chipIcon: { fontSize: 16 },
  chipLabel: { color: palette.ink, fontSize: 14, fontWeight: '700' },
  chipLabelSelected: { color: '#FFFFFF' },
  input: {
    backgroundColor: palette.surface,
    borderRadius: radii.input,
    borderWidth: 1,
    borderColor: palette.line,
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 15,
    color: palette.ink,
    minHeight: 52,
  },
  cardOuter: {
    borderRadius: radii.card,
    backgroundColor: palette.glassStrong,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    overflow: 'hidden',
  },
  cardInner: { overflow: 'hidden', borderRadius: radii.card },
  cardContent: { padding: spacing.lg },
  diffPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radii.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  diffWrenches: { fontSize: 12 },
  diffLabel: { fontSize: 12, fontWeight: '800' },
  safetyBanner: {
    backgroundColor: palette.orangeSoft,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: '#FDBA74',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  safetyTitle: { fontFamily: type.title.fontFamily, fontSize: 18, color: palette.orangeDeep },
  safetyText: { fontSize: 14, lineHeight: 20, color: palette.ink },
  safetyFine: { fontSize: 12, lineHeight: 17, color: palette.body, fontStyle: 'italic' },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', height: 24 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  empty: { alignItems: 'center', padding: spacing.xxl, gap: spacing.sm },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontFamily: type.title.fontFamily, fontSize: 20, color: palette.ink, textAlign: 'center' },
  emptyBody: { fontSize: 15, lineHeight: 22, color: palette.body, textAlign: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  badge: { borderRadius: radii.pill, paddingVertical: 5, paddingHorizontal: 10 },
  badgeLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  topTabs: {
    flexDirection: 'row',
    backgroundColor: palette.primarySoft,
    borderRadius: radii.pill,
    padding: 4,
    gap: 4,
  },
  topTab: {
    borderRadius: radii.pill,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  topTabActive: { backgroundColor: palette.primary },
  topTabLabel: { fontSize: 14, fontWeight: '700', color: palette.body },
  topTabLabelActive: { color: '#FFFFFF' },
});
