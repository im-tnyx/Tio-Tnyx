import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.masthead}>
          <Text style={styles.wordmark} accessibilityLabel="TNYX">
            TNYX
          </Text>
          <Text style={styles.eyebrow}>MOBILE FOUNDATION / 01</Text>
        </View>

        <View style={styles.preview}>
          <View style={styles.dot} accessible={false} />
          <Text style={styles.previewLabel}>DEVELOPMENT PREVIEW</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.kicker}>A little space to begin.</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Make room{'\n'}for movement.
          </Text>
          <Text style={styles.intro}>
            Your training, at your pace. This is the first step toward a
            private, local-first workout companion.
          </Text>
        </View>

        <View style={styles.card}>
          <View accessible={false} style={styles.mark}>
            <View style={[styles.bar, styles.barShort]} />
            <View style={[styles.bar, styles.barMedium]} />
            <View style={styles.bar} />
          </View>
          <Text accessibilityRole="header" style={styles.cardTitle}>
            A foundation for what’s next.
          </Text>
          <Text style={styles.body}>
            The mobile shell is here. Workout recording and history are coming
            in later stages.
          </Text>
          <View style={styles.divider} />
          <Text style={styles.note}>
            No account connection. No workout data collected or saved.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>Built to start small.</Text>
          <Text style={styles.footerText}>
            Preview the layout, text size and feel on your phone. This
            development app is not ready for real training data.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F5F3ED' },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 32,
  },
  masthead: { gap: 8 },
  wordmark: {
    color: '#202A25',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 3,
  },
  eyebrow: {
    color: '#56625B',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
  },
  preview: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 6,
    backgroundColor: '#E4E9DD',
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#354C37' },
  previewLabel: {
    flexShrink: 1,
    color: '#354C37',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  hero: { gap: 16 },
  kicker: { color: '#56625B', fontSize: 15 },
  title: {
    color: '#202A25',
    fontSize: 44,
    fontWeight: '600',
    letterSpacing: -1.5,
  },
  intro: { color: '#4D5A52', fontSize: 17, lineHeight: 26 },
  card: { backgroundColor: '#E9E4D9', padding: 24, borderRadius: 16, gap: 16 },
  mark: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    height: 42,
    marginBottom: 8,
  },
  bar: { width: 10, height: 42, borderRadius: 3, backgroundColor: '#50644E' },
  barShort: { height: 18 },
  barMedium: { height: 30 },
  cardTitle: { color: '#202A25', fontSize: 23, fontWeight: '600' },
  body: { color: '#4D5A52', fontSize: 16, lineHeight: 25 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: '#A2AA9E' },
  note: { color: '#4D5A52', fontSize: 14, lineHeight: 22 },
  footer: { gap: 8 },
  footerTitle: { color: '#202A25', fontSize: 15, fontWeight: '600' },
  footerText: { color: '#56625B', fontSize: 14, lineHeight: 22 },
});
