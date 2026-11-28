import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Card,
  Chip,
  DemoBadge,
  DifficultyPills,
  EmptyState,
  GuidePhoto,
  IconButton,
  LiveBadge,
  PrimaryButton,
  SpringPress,
  StyledInput,
  TopTabs,
  WrenchRefresh,
} from '@/components/ui';
import { getRepairGuide } from '@/lib/ai';
import { SUGGESTED_DESCRIPTIONS } from '@/lib/demoai';
import { useApp } from '@/lib/store';
import { palette, radii, shadows, spacing, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, type Category } from '@/lib/types';

const TABS = [
  { key: 'diagnose', label: 'Diagnose' },
  { key: 'repairs', label: 'My Repairs' },
  { key: 'guides', label: 'Guides' },
];

/** Diagnose home — typographic hero, describe/photo input, category chips, popular fixes. */
export default function DiagnoseScreen() {
  const { guides, addGuide, fixesCount, user, guest } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'live' | 'demo' | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [popularOrder, setPopularOrder] = useState(0);
  const pull = useSharedValue(0);

  const doRefresh = useCallback(() => {
    setRefreshing(true);
    setRefreshNote(null);
    setTimeout(() => {
      setPopularOrder((n) => n + 1);
      setRefreshing(false);
      setRefreshNote('Workbench tidied — popular fixes refreshed.');
      setTimeout(() => setRefreshNote(null), 2500);
    }, 900);
  }, []);

  // Custom pull-to-refresh: a wrench drops in and screws itself in as
  // the finger pulls (scrubbed by distance). Past the threshold,
  // release spins the wrench while the list refreshes.
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      if (e.contentOffset.y < 0) pull.value = Math.min(1, -e.contentOffset.y / 90);
    },
    onEndDrag: (e) => {
      if (e.contentOffset.y < -90) {
        pull.value = 1;
      } else {
        pull.value = withSpring(0);
      }
    },
  });
  const pullStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 0.4 + pull.value * 0.6 }, { translateY: (1 - pull.value) * -20 }],
    opacity: pull.value,
  }));

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri);
  }

  async function handleDiagnose() {
    if (description.trim().length < 4 && !photoUri) {
      setError('Tell me what is broken first — a few words are enough.');
      return;
    }
    setBusy(true);
    setError(null);
    setSource(null);
    try {
      const { guide, source: src } = await getRepairGuide(description.trim(), category, photoUri);
      setSource(src);
      addGuide(guide);
      setDescription('');
      setPhotoUri(null);
      setCategory(null);
      router.push(`/repair/${guide.id}`);
    } catch {
      setError('Something went wrong getting your guide. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const popular = [...guides].sort((a, b) => b.createdAt - a.createdAt);
  const rotated = popularOrder % 2 === 0 ? popular : [...popular].reverse();
  const shown = rotated.slice(0, 6);

  return (
    <SafeAreaView style={styles.safe}>
      <LinearGradient colors={palette.aurora} style={StyleSheet.absoluteFill} />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <Animated.View entering={FadeInDown.springify()} style={[styles.pullWrench, pullStyle]}>
            <WrenchRefresh size={40} progress={1} active={refreshing} />
            <Text style={styles.refreshText}>
              {refreshing ? 'Screwing in a fresh list…' : refreshNote ?? ''}
            </Text>
          </Animated.View>

          <View style={styles.headerRow}>
            <View>
              <Text style={[type.label, { color: palette.orange }]}>FIXMATE</Text>
              <Text style={[type.display, styles.wordmark]}>Fix it yourself, safely.</Text>
            </View>
            <IconButton label="⚙️" onPress={() => router.push('/settings')} />
          </View>

          <TopTabs
            tabs={TABS}
            active="diagnose"
            onChange={(key) => {
              if (key === 'repairs') router.push('/history');
              if (key === 'guides') router.push('/guides');
            }}
          />

          <Animated.View entering={FadeInDown.springify().delay(80)}>
            <Text style={[r.display, styles.hero]}>
              What&apos;s{'\n'}broken?
            </Text>
            <Text style={styles.heroSub}>
              Describe it or snap a photo. Get a safe, step-by-step fix — with the tools, the
              parts, and an honest call on when to phone a pro instead.
            </Text>
          </Animated.View>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{guides.length}</Text>
              <Text style={styles.statLabel}>guides ready</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>{fixesCount}</Text>
              <Text style={styles.statLabel}>repairs tried</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statNum}>6</Text>
              <Text style={styles.statLabel}>demo fixes</Text>
            </View>
          </View>

          <Card delay={120}>
            <Text style={styles.cardTitle}>Describe the problem</Text>
            <StyledInput
              value={description}
              onChangeText={setDescription}
              placeholder="My kitchen faucet keeps dripping…"
              multiline
              numberOfLines={3}
              style={{ minHeight: 84, textAlignVertical: 'top', marginTop: spacing.sm }}
            />
            <Text style={styles.sectionLabel}>What kind of thing is it?</Text>
            <View style={styles.chipGrid}>
              {CATEGORIES.map((c) => (
                <Chip
                  key={c.key}
                  label={c.label}
                  icon={c.icon}
                  selected={category === c.key}
                  onPress={() => setCategory(category === c.key ? null : c.key)}
                />
              ))}
            </View>
            <View style={styles.photoRow}>
              <SpringPress onPress={pickPhoto} style={{ flex: 1 }}>
                <View style={styles.photoButton}>
                  <Text style={styles.photoButtonText}>{photoUri ? '📷 Photo added — tap to change' : '📷 Add a photo'}</Text>
                </View>
              </SpringPress>
              {photoUri ? (
                <SpringPress onPress={() => setPhotoUri(null)}>
                  <View style={styles.photoClear}>
                    <Text style={styles.photoClearText}>✕</Text>
                  </View>
                </SpringPress>
              ) : null}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {source ? (
              <View style={styles.sourceRow}>
                {source === 'live' ? <LiveBadge /> : <DemoBadge />}
                <Text style={styles.sourceText}>
                  {source === 'live' ? 'Live guide' : 'Demo guide — live AI is not configured yet'}
                </Text>
              </View>
            ) : null}
            <View style={{ marginTop: spacing.md }}>
              <PrimaryButton label="Get my fix" loading={busy} onPress={handleDiagnose} sub="Safety warnings come first" />
            </View>
            <Text style={styles.tryLabel}>Or try one of these:</Text>
            <View style={styles.chipGrid}>
              {SUGGESTED_DESCRIPTIONS.slice(0, 3).map((s) => (
                <Chip key={s} label={s} onPress={() => setDescription(s)} />
              ))}
            </View>
          </Card>

          <View style={styles.sectionHead}>
            <Text style={[type.title, { color: palette.ink }]}>Popular fixes</Text>
            <SpringPress onPress={doRefresh} haptic>
              <View style={styles.refreshChip}>
                <WrenchRefresh size={18} progress={1} active={refreshing} />
                <Text style={styles.refreshChipLabel}>Refresh</Text>
              </View>
            </SpringPress>
          </View>
          {refreshNote ? <Text style={styles.refreshNote}>{refreshNote}</Text> : null}

          {shown.length === 0 ? (
            <EmptyState
              title="No guides yet"
              body="Demo guides are off. Turn them back on in Settings, or describe a broken thing above to get your first fix."
              actionLabel="Open Settings"
              onAction={() => router.push('/settings')}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {shown.map((guide, i) => (
                <Animated.View key={guide.id} entering={FadeInDown.springify().delay(160 + i * 60)}>
                  <SpringPress
                    onPress={() => router.push(`/repair/${guide.id}`)}
                    haptic
                    style={{ width: '100%' }}
                  >
                    <View style={[styles.jobCard, shadows.card]}>
                      <GuidePhoto guide={guide} height={150} />
                      <View style={styles.jobBody}>
                        <View style={styles.jobTop}>
                          <Text style={styles.jobTitle} numberOfLines={2}>
                            {guide.title}
                          </Text>
                          {guide.isDemo ? <DemoBadge /> : <LiveBadge />}
                        </View>
                        <Text style={styles.jobDesc} numberOfLines={2}>
                          {guide.description}
                        </Text>
                        <View style={styles.jobMeta}>
                          <DifficultyPills difficulty={guide.difficulty} />
                          <View style={styles.timeChip}>
                            <Text style={styles.timeChipText}>⏱ {guide.time}</Text>
                          </View>
                          <Text style={styles.jobCat}>{guide.category}</Text>
                        </View>
                      </View>
                    </View>
                  </SpringPress>
                </Animated.View>
              ))}
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {user ? `Signed in as ${user.name ?? user.email ?? 'you'}` : guest ? 'Browsing as a guest' : 'Signed out'} · Less e-waste, more fixed things.
            </Text>
            <Text style={styles.footerLink} onPress={() => router.push('/help')}>
              How FixMate works →
            </Text>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  scroll: { paddingBottom: spacing.xxl },
  pullWrench: { alignItems: 'center', height: 0, overflow: 'visible', zIndex: 5 },
  refreshText: { fontSize: 12, color: palette.body, marginTop: 4 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: spacing.md },
  wordmark: { color: palette.ink, fontSize: 20, lineHeight: 24 },
  hero: { color: palette.ink, marginTop: spacing.xl },
  heroSub: { fontSize: 16, lineHeight: 24, color: palette.body, marginTop: spacing.sm, maxWidth: 520 },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg, marginBottom: spacing.lg },
  stat: { flex: 1, backgroundColor: palette.surface, borderRadius: radii.card, padding: spacing.md, alignItems: 'center', ...shadows.float },
  statNum: { fontFamily: type.display.fontFamily, fontSize: 26, color: palette.orange },
  statLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: palette.muted, textTransform: 'uppercase', marginTop: 2 },
  cardTitle: { fontFamily: type.title.fontFamily, fontSize: 19, color: palette.ink },
  sectionLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 0.8, color: palette.muted, textTransform: 'uppercase', marginTop: spacing.md, marginBottom: spacing.sm },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, alignItems: 'center' },
  photoButton: { borderRadius: radii.pill, borderWidth: 1, borderStyle: 'dashed', borderColor: palette.steel, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', backgroundColor: palette.primaryPale, minHeight: 44, justifyContent: 'center' },
  photoButtonText: { fontSize: 14, fontWeight: '700', color: palette.ink },
  photoClear: { width: 44, height: 44, borderRadius: 22, backgroundColor: palette.hardSoft, alignItems: 'center', justifyContent: 'center' },
  photoClearText: { fontSize: 18, color: palette.hard, fontWeight: '800' },
  error: { color: palette.error, fontSize: 14, marginTop: spacing.sm },
  sourceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  sourceText: { fontSize: 13, color: palette.body },
  tryLabel: { fontSize: 13, fontWeight: '700', color: palette.body, marginTop: spacing.md, marginBottom: spacing.sm },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl, marginBottom: spacing.md },
  refreshChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: palette.surface, borderRadius: radii.pill, paddingVertical: 4, paddingRight: 12, paddingLeft: 4, borderWidth: 1, borderColor: palette.line },
  refreshChipLabel: { fontSize: 13, fontWeight: '700', color: palette.ink },
  refreshNote: { fontSize: 13, color: palette.success, marginBottom: spacing.sm },
  jobCard: { backgroundColor: palette.surface, borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: palette.line },
  jobBody: { padding: spacing.md, gap: spacing.sm },
  jobTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  jobTitle: { fontFamily: type.title.fontFamily, fontSize: 19, color: palette.ink, flex: 1 },
  jobDesc: { fontSize: 14, lineHeight: 20, color: palette.body },
  jobMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  timeChip: { backgroundColor: palette.steelSoft, borderRadius: radii.pill, paddingVertical: 6, paddingHorizontal: 12 },
  timeChipText: { fontSize: 12, fontWeight: '700', color: palette.steelDeep },
  jobCat: { fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'capitalize' },
  footer: { marginTop: spacing.xl, alignItems: 'center', gap: spacing.sm },
  footerText: { fontSize: 13, color: palette.muted, textAlign: 'center' },
  footerLink: { fontSize: 14, fontWeight: '700', color: palette.orangeDeep },
});
