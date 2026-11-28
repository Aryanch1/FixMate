import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { Card, GhostButton, Header, SectionHeader } from '@/components/ui';

/** Help & support — how FixMate works, screen by screen. */
export default function HelpScreen() {
  const router = useRouter();
  const r = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { maxWidth: r.contentMaxWidth, alignSelf: 'center', width: '100%' }]}
      >
        <View style={{ padding: r.pad }}>
          <Header title="Help" onBack={() => router.back()} />
          <SectionHeader kicker="FixMate" title="How it works" />

          <View style={{ gap: spacing.md }}>
            <Card>
              <Text style={styles.cardTitle}>🔧 Diagnose</Text>
              <Text style={styles.cardBody}>
                Describe what is broken in plain words, pick a category, and add a photo if it
                helps. Tap “Get my fix” and FixMate writes a step-by-step guide: likely cause,
                difficulty, time, tools, parts, numbered steps — and safety warnings first.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>⚠️ Safety first</Text>
              <Text style={styles.cardBody}>
                Every guide opens with a safety banner. Unplug the item or shut off the water
                before you start. Never touch a gas line or the electrical panel — if you smell
                gas, leave the house and call your gas company. FixMate is general help, not a
                substitute for a professional.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>📞 Call a pro</Text>
              <Text style={styles.cardBody}>
                Hard jobs, gas work and electrical-panel work show a “Call a pro instead” card.
                Tap a step on the guide to tick it off as you go; finish them all and you get a
                small celebration.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>📚 Guides</Text>
              <Text style={styles.cardBody}>
                Every guide you open is saved in the library, filterable by category. Six demo
                fixes come with the app so you can try it right away — hide or clear them in
                Settings.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>🕘 My Repairs</Text>
              <Text style={styles.cardBody}>
                Your repair history lives here: tap any entry to jump straight back to that
                guide. Clear the history any time from Settings.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>👤 Accounts</Text>
              <Text style={styles.cardBody}>
                Sign in with Google or an email account to keep your repairs saved across visits.
                Guest mode works fully but lasts for this visit only. Your profile, photo and
                display name live in Settings.
              </Text>
            </Card>
            <Card>
              <Text style={styles.cardTitle}>🌱 Why fix it?</Text>
              <Text style={styles.cardBody}>
                Every thing you repair is one less thing in landfill and money saved. If a fix
                does not hold, the part underneath may be worn out — that is the moment to call
                a pro, not to force it.
              </Text>
            </Card>
          </View>

          <View style={{ marginTop: spacing.xl }}>
            <GhostButton label="Back to Diagnose" onPress={() => router.push('/')} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: palette.ground, flex: 1 },
  scroll: { paddingBottom: spacing.xxl },
  cardTitle: { ...type.subtitle, color: palette.ink, marginBottom: spacing.sm },
  cardBody: { ...type.body, color: palette.body },
});
