import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Card,
  DemoBadge,
  DifficultyPills,
  EmptyState,
  GuidePhoto,
  Header,
  LiveBadge,
  SafetyBanner,
  SpringPress,
} from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, radii, spacing, type, useResponsive } from '@/lib/theme';

/** Guide detail — full-screen takeover: safety banner first, then steps. */
export default function RepairDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { guideById, recordHistory } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const guide = id ? guideById(id) : undefined;
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set());
  const celebrated = !!guide && doneSteps.size === guide.steps.length && guide.steps.length > 0;

  // Opening a guide records it in My Repairs (one-tap re-use later).
  useEffect(() => {
    if (guide) {
      recordHistory({ guideId: guide.id, title: guide.title, category: guide.category });
    }
    // Record once per guide open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide?.id]);

  if (!guide) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={{ padding: 20 }}>
          <Header title="Guide" onBack={() => router.back()} />
          <EmptyState
            title="Guide not found"
            body="This fix is no longer saved here. Try the Diagnose tab to get a fresh guide."
            actionLabel="Go to Diagnose"
            onAction={() => router.push('/')}
          />
        </View>
      </SafeAreaView>
    );
  }

  function toggleStep(i: number) {
    setDoneSteps((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <Header title="Repair guide" onBack={() => router.back()} />
          <Animated.View entering={FadeInDown.springify()}>
            <GuidePhoto guide={guide} height={220} />
          </Animated.View>

          <View style={styles.titleRow}>
            <Text style={[r.display, styles.title]}>{guide.title}</Text>
            {guide.isDemo ? <DemoBadge /> : <LiveBadge />}
          </View>
          <Text style={styles.desc}>{guide.description}</Text>

          <View style={styles.metaRow}>
            <DifficultyPills difficulty={guide.difficulty} />
            <View style={styles.timeChip}>
              <Text style={styles.timeChipText}>⏱ {guide.time}</Text>
            </View>
            <Text style={styles.cat}>{guide.category}</Text>
          </View>

          <View style={{ marginTop: spacing.lg }}>
            <SafetyBanner warnings={guide.safety} />
          </View>

          <Card delay={100}>
            <Text style={styles.cardTitle}>Likely cause</Text>
            <Text style={styles.cardBody}>{guide.cause}</Text>
          </Card>

          <View style={styles.twoCol}>
            <Card delay={140}>
              <Text style={styles.cardTitle}>Tools needed</Text>
              <View style={styles.pills}>
                {guide.tools.length === 0 ? (
                  <Text style={styles.cardBody}>No tools — call a pro.</Text>
                ) : (
                  guide.tools.map((t) => (
                    <View key={t} style={styles.pill}>
                      <Text style={styles.pillText}>{t}</Text>
                    </View>
                  ))
                )}
              </View>
            </Card>
            <Card delay={180}>
              <Text style={styles.cardTitle}>Parts needed</Text>
              <View style={styles.pills}>
                {guide.parts.length === 0 ? (
                  <Text style={styles.cardBody}>No parts — call a pro.</Text>
                ) : (
                  guide.parts.map((p) => (
                    <View key={p} style={[styles.pill, styles.partPill]}>
                      <Text style={styles.pillText}>{p}</Text>
                    </View>
                  ))
                )}
              </View>
            </Card>
          </View>

          <Text style={[type.title, styles.stepsTitle]}>Steps</Text>
          <Text style={styles.stepsSub}>
            {doneSteps.size} of {guide.steps.length} done — tap a step when you finish it.
          </Text>
          <View style={{ gap: spacing.md }}>
            {guide.steps.map((step, i) => {
              const done = doneSteps.has(i);
              return (
                <Animated.View key={i} entering={FadeInDown.springify().delay(200 + i * 50)}>
                  <SpringPress onPress={() => toggleStep(i)} haptic>
                    <View style={[styles.stepCard, done && styles.stepDone]}>
                      <View style={[styles.stepNum, done && styles.stepNumDone]}>
                        <Text style={[styles.stepNumText, done && styles.stepNumTextDone]}>
                          {done ? '✓' : i + 1}
                        </Text>
                      </View>
                      <Text style={[styles.stepText, done && styles.stepTextDone]}>{step}</Text>
                    </View>
                  </SpringPress>
                </Animated.View>
              );
            })}
          </View>

          {celebrated ? (
            <Card delay={0}>
              <Text style={styles.celebrate}>🎉 Fixed! Nice work — one less thing in landfill.</Text>
              <Text style={styles.cardBody}>
                If it holds for a day, it is a real fix. If it breaks again the same way, the part
                underneath may be worn out — time for a pro.
              </Text>
            </Card>
          ) : null}

          {guide.callAPro ? (
            <View style={styles.proCard}>
              <Text style={styles.proTitle}>📞 Call a pro instead</Text>
              <Text style={styles.proBody}>{guide.proReason ?? 'This fix is beyond a safe DIY job.'}</Text>
              <Text style={styles.proFine}>
                A licensed professional has the right tools and the right insurance for this one.
              </Text>
            </View>
          ) : null}

          <Text style={styles.disclaimer}>
            Safety first: this guide is general help, not a substitute for a professional. If
            anything feels unsafe, stop and call a pro.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  scroll: { paddingBottom: spacing.xxl },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.lg },
  title: { color: palette.ink, flex: 1 },
  desc: { fontSize: 16, lineHeight: 24, color: palette.body, marginTop: spacing.sm },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', marginTop: spacing.md },
  timeChip: { backgroundColor: palette.steelSoft, borderRadius: radii.pill, paddingVertical: 6, paddingHorizontal: 12 },
  timeChipText: { fontSize: 12, fontWeight: '700', color: palette.steelDeep },
  cat: { fontSize: 12, fontWeight: '700', color: palette.muted, textTransform: 'capitalize' },
  cardTitle: { fontFamily: type.title.fontFamily, fontSize: 18, color: palette.ink, marginBottom: spacing.sm },
  cardBody: { fontSize: 15, lineHeight: 22, color: palette.body },
  twoCol: { gap: spacing.md, marginTop: spacing.md },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: { backgroundColor: palette.primarySoft, borderRadius: radii.pill, paddingVertical: 8, paddingHorizontal: 14 },
  partPill: { backgroundColor: palette.orangeSoft },
  pillText: { fontSize: 13, fontWeight: '700', color: palette.ink },
  stepsTitle: { color: palette.ink, marginTop: spacing.xl },
  stepsSub: { fontSize: 13, color: palette.muted, marginTop: spacing.xs, marginBottom: spacing.md },
  stepCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: 'flex-start',
  },
  stepDone: { backgroundColor: palette.easySoft, borderColor: palette.easy },
  stepNum: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumDone: { backgroundColor: palette.easy },
  stepNumText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  stepNumTextDone: { color: '#FFFFFF' },
  stepText: { fontSize: 15, lineHeight: 22, color: palette.ink, flex: 1, paddingTop: 6 },
  stepTextDone: { color: palette.muted, textDecorationLine: 'line-through' },
  celebrate: { fontFamily: type.title.fontFamily, fontSize: 18, color: palette.easy, marginBottom: spacing.sm },
  proCard: {
    backgroundColor: palette.hardSoft,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  proTitle: { fontFamily: type.title.fontFamily, fontSize: 19, color: palette.hard },
  proBody: { fontSize: 15, lineHeight: 22, color: palette.ink },
  proFine: { fontSize: 13, lineHeight: 19, color: palette.body },
  disclaimer: { fontSize: 12, lineHeight: 17, color: palette.muted, fontStyle: 'italic', marginTop: spacing.xl, textAlign: 'center' },
});
