/**
 * RESEARCH SPIKE (sprint 2): React Native Paper vs our own NativeWind components.
 * Open on your phone via Settings > "Research spike" (only visible in development).
 */
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OPTIONS = [
  { href: '/spike/paper', title: 'A. React Native Paper', body: 'Ready-made Material 3 components, themed with our tokens.' },
  { href: '/spike/custom', title: 'B. Own components + NativeWind', body: 'The same screen with components we built ourselves.' },
] as const;

export default function SpikeIndex() {
  return (
    <SafeAreaView style={styles.root}>
      <Pressable onPress={() => router.back()} accessibilityRole="button">
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>
      <Text style={styles.h1}>Research spike</Text>
      <Text style={styles.lead}>Same “Log a moment” screen, built two ways. Try both, also in dark mode (moon icon).</Text>
      {OPTIONS.map((o) => (
        <Pressable key={o.href} accessibilityRole="button" style={styles.card} onPress={() => router.push(o.href as Href)}>
          <Text style={styles.title}>{o.title}</Text>
          <Text style={styles.body}>{o.body}</Text>
        </Pressable>
      ))}
      <View />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 20, gap: 12, backgroundColor: '#F7F8F7' },
  back: { fontFamily: 'Manrope_600SemiBold', color: '#1F5857', fontSize: 16 },
  h1: { fontFamily: 'Manrope_800ExtraBold', fontSize: 28, color: '#143431' },
  lead: { fontFamily: 'Manrope_400Regular', fontSize: 15, color: '#4A5A58', marginBottom: 8 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E8ECEA' },
  title: { fontFamily: 'Manrope_700Bold', fontSize: 17, color: '#143431' },
  body: { fontFamily: 'Manrope_400Regular', fontSize: 14, color: '#4A5A58', marginTop: 4 },
});
