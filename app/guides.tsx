import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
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
  SectionHeader,
  SpringPress,
  TopTabs,
} from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, type Category } from '@/lib/types';

const TABS = [
  { key: 'diagnose', label: 'Diagnose' },
  { key: 'repairs', label: 'My Repairs' },
  { key: 'guides', label: 'Guides' },
];

/** Guides library — every saved and demo guide, filterable by category. */
export default function GuidesScreen() {
  const { guides } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [filter, setFilter] = useState<Category | 'all'>('all');

  const shown = useMemo(
    () => (filter === 'all' ? guides : guides.filter((g) => g.category === filter)),
    [guides, filter],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <View style={styles.headerRow}>
            <Text style={[type.title, { color: palette.ink }]}>Guides</Text>
            <IconButton label="⚙️" onPress={() => router.push('/settings')} />
          </View>
          <TopTabs
            tabs={TABS}
            active="guides"
            onChange={(key) => {
              if (key === 'diagnose') router.push('/');
              if (key === 'repairs') router.push('/history');
            }}
          />
          <SectionHeader kicker="FixMate library" title="Every fix, in one place" />
          <View style={styles.chipRow}>
            <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
            {CATEGORIES.map((c) => (
              <Chip
                key={c.key}
                label={c.label}
                icon={c.icon}
                selected={filter === c.key}
                onPress={() => setFilter(filter === c.key ? 'all' : c.key)}
              />
            ))}
          </View>
          {shown.length === 0 ? (
            <EmptyState
              title="No guides here yet"
              body="Describe a broken thing on the Diagnose tab and FixMate will write a guide for it — it will show up here."
              actionLabel="Diagnose something"
              onAction={() => router.push('/')}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {shown.map((guide, i) => (
                <Animated.View key={guide.id} entering={FadeInDown.springify().delay(i * 50)}>
                  <SpringPress onPress={() => router.push(`/repair/${guide.id}`)} haptic>
                    <Card>
                      <GuidePhoto guide={guide} height={140} />
                      <View style={styles.cardBody}>
                        <View style={styles.cardTop}>
                          <Text style={styles.cardTitle} numberOfLines={2}>
                            {guide.title}
                          </Text>
                          {guide.isDemo ? <DemoBadge /> : <LiveBadge />}
                        </View>
                        <Text style={styles.cardDesc} numberOfLines={2}>
                          {guide.description}
                        </Text>
                        <View style={styles.cardMeta}>
                          <DifficultyPills difficulty={guide.difficulty} />
                          <Text style={styles.cardTime}>⏱ {guide.time}</Text>
                          <Text style={styles.cardSteps}>{guide.steps.length} steps</Text>
                        </View>
                      </View>
                    </Card>
                  </SpringPress>
                </Animated.View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  scroll: { paddingBottom: spacing.xxl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  cardBody: { marginTop: spacing.md, gap: spacing.sm },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm },
  cardTitle: { fontFamily: type.title.fontFamily, fontSize: 19, color: palette.ink, flex: 1 },
  cardDesc: { fontSize: 14, lineHeight: 20, color: palette.body },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  cardTime: { fontSize: 13, fontWeight: '700', color: palette.steelDeep },
  cardSteps: { fontSize: 13, color: palette.muted },
});
