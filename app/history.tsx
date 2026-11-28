import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, IconButton, SectionHeader, SpringPress, TopTabs } from '@/components/ui';
import { timeAgo } from '@/lib/data';
import { useApp } from '@/lib/store';
import { palette, radii, spacing, type, useResponsive } from '@/lib/theme';

const TABS = [
  { key: 'diagnose', label: 'Diagnose' },
  { key: 'repairs', label: 'My Repairs' },
  { key: 'guides', label: 'Guides' },
];

/** My Repairs — history of guides opened, one-tap re-use, clear control in Settings. */
export default function HistoryScreen() {
  const { history, applyHistory, clearHistory } = useApp();
  const router = useRouter();
  const r = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: r.pad }}>
          <View style={styles.headerRow}>
            <Text style={[type.title, { color: palette.ink }]}>My Repairs</Text>
            <IconButton label="⚙️" onPress={() => router.push('/settings')} />
          </View>
          <TopTabs
            tabs={TABS}
            active="repairs"
            onChange={(key) => {
              if (key === 'diagnose') router.push('/');
              if (key === 'guides') router.push('/guides');
            }}
          />
          <SectionHeader kicker="Your history" title="Fixes you have tried" />
          {history.length === 0 ? (
            <EmptyState
              title="Nothing fixed yet"
              body="Guides you open show up here, so the next time the same thing breaks you can jump straight back to the fix."
              actionLabel="Diagnose something"
              onAction={() => router.push('/')}
            />
          ) : (
            <View style={{ gap: spacing.md }}>
              {history.map((entry, i) => {
                const guide = applyHistory(entry);
                return (
                  <Animated.View key={entry.id} entering={FadeInDown.springify().delay(i * 50)}>
                    <SpringPress
                      onPress={() => {
                        if (guide) router.push(`/repair/${guide.id}`);
                      }}
                      haptic
                    >
                      <View style={styles.row}>
                        <View style={styles.wrenchTile}>
                          <Text style={styles.wrenchIcon}>🔧</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {entry.title}
                          </Text>
                          <Text style={styles.rowMeta}>
                            {entry.category} · {timeAgo(entry.at)}
                          </Text>
                        </View>
                        <Text style={styles.rowArrow}>›</Text>
                      </View>
                    </SpringPress>
                  </Animated.View>
                );
              })}
              <SpringPress onPress={clearHistory} haptic>
                <View style={styles.clearRow}>
                  <Text style={styles.clearText}>Clear repair history</Text>
                </View>
              </SpringPress>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
  },
  wrenchTile: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.orangeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrenchIcon: { fontSize: 24 },
  rowTitle: { fontSize: 16, fontWeight: '700' as const, color: palette.ink },
  rowMeta: { fontSize: 13, color: palette.muted, marginTop: 2, textTransform: 'capitalize' },
  rowArrow: { fontSize: 26, color: palette.muted },
  clearRow: { alignItems: 'center', paddingVertical: spacing.md },
  clearText: { fontSize: 14, fontWeight: '700', color: palette.error },
});
