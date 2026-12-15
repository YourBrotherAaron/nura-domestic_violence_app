/**
 * RESEARCH SPIKE, option B: the same "Log a moment" screen, built with our own
 * Material Design 3 components (components/spike-m3) styled with NativeWind.
 */
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  M3Button,
  M3Card,
  M3Dialog,
  M3FilterChip,
  M3SegmentedButtons,
  M3Snackbar,
  M3SwitchRow,
  M3TextField,
  M3ThemeScope,
  M3TopAppBar,
} from '@/components/spike-m3';
import { EVIDENCE_TYPES, FEELINGS, MAX_NOTE_LENGTH } from '@/spike/demo-content';

export default function CustomSpikeScreen() {
  const [dark, setDark] = useState(false);

  const [type, setType] = useState<string>('note');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [feelings, setFeelings] = useState<string[]>([]);
  const [hidden, setHidden] = useState(true);
  const [saved, setSaved] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const hideSnackbar = useCallback(() => setSaved(false), []);

  const titleError = title.length > 0 && title.trim().length < 3;
  const toggleFeeling = (f: string) =>
    setFeelings((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  return (
    <M3ThemeScope dark={dark}>
      <SafeAreaView edges={['top']} className="flex-1">
        <M3TopAppBar
          title="Log a moment"
          onBack={() => router.back()}
          action={{
            icon: dark ? 'white-balance-sunny' : 'weather-night',
            label: 'Toggle dark mode',
            onPress: () => setDark((d) => !d),
          }}
        />

        <ScrollView contentContainerClassName="gap-4 p-4">
          <M3SegmentedButtons value={type} onValueChange={setType} buttons={EVIDENCE_TYPES} />

          <M3TextField
            label="Title"
            value={title}
            onChangeText={setTitle}
            error={titleError ? 'Use at least 3 characters.' : undefined}
          />

          <M3TextField
            label="What happened?"
            value={note}
            onChangeText={(t) => setNote(t.slice(0, MAX_NOTE_LENGTH))}
            multiline
            helper={`${note.length}/${MAX_NOTE_LENGTH} · Only you can see this.`}
          />

          <View className="gap-2">
            <Text className="font-manrope-semibold text-sm text-m3-on-surface">How do you feel?</Text>
            <View className="flex-row flex-wrap gap-2">
              {FEELINGS.map((f) => (
                <M3FilterChip key={f} label={f} selected={feelings.includes(f)} onPress={() => toggleFeeling(f)} />
              ))}
            </View>
          </View>

          <M3SwitchRow
            title="Hide from recent moments"
            description="It stays in your case, but not on Home."
            value={hidden}
            onValueChange={setHidden}
          />

          <M3Card
            title="Linked incident"
            subtitle="Tuesday 3 November, kitchen"
            actions={<M3Button variant="text">Change</M3Button>}
          />

          <View className="gap-2">
            <M3Button icon="lock" onPress={() => setSaved(true)}>
              Save securely
            </M3Button>
            <M3Button variant="outlined" onPress={() => setConfirmDiscard(true)}>
              Cancel
            </M3Button>
          </View>
        </ScrollView>

        <M3Dialog
          visible={confirmDiscard}
          dark={dark}
          title="Discard this note?"
          body="What you wrote will not be saved."
          onDismiss={() => setConfirmDiscard(false)}
          actions={
            <>
              <M3Button variant="text" onPress={() => setConfirmDiscard(false)}>Keep editing</M3Button>
              <M3Button variant="text" onPress={() => { setConfirmDiscard(false); router.back(); }}>Discard</M3Button>
            </>
          }
        />

        <M3Snackbar visible={saved} onDismiss={hideSnackbar}>
          Saved to your case (demo, nothing was stored).
        </M3Snackbar>
      </SafeAreaView>
    </M3ThemeScope>
  );
}
