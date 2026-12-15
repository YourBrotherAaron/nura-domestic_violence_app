/**
 * RESEARCH SPIKE, option A: the "Log a moment" test screen built with
 * React Native Paper (Material Design 3). Every component below comes from
 * the library; we only pass our colour tokens and font into the theme.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import {
  Appbar,
  Button,
  Card,
  Chip,
  configureFonts,
  Dialog,
  HelperText,
  List,
  MD3DarkTheme,
  MD3LightTheme,
  PaperProvider,
  Portal,
  SegmentedButtons,
  Snackbar,
  Switch,
  Text,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EVIDENCE_TYPES, FEELINGS, MAX_NOTE_LENGTH } from '@/spike/demo-content';
import { m3Dark, m3Light } from '@/spike/tokens';

function makeTheme(dark: boolean) {
  const base = dark ? MD3DarkTheme : MD3LightTheme;
  const c = dark ? m3Dark : m3Light;
  return {
    ...base,
    colors: {
      ...base.colors,
      ...c,
      // Paper 5 still uses the older M3 "elevation tint" keys instead of the newer
      // surfaceContainer roles, so we map them ourselves. Without this, dialogs and
      // menus keep Paper's default purple tint.
      elevation: {
        level0: 'transparent',
        level1: c.surfaceContainerLow,
        level2: c.surfaceContainer,
        level3: c.surfaceContainerHigh,
        level4: c.surfaceContainerHigh,
        level5: c.surfaceContainerHighest,
      },
    },
    fonts: configureFonts({ config: { fontFamily: 'Manrope_500Medium' } }),
  };
}

export default function PaperSpikeScreen() {
  const [dark, setDark] = useState(false);
  const theme = useMemo(() => makeTheme(dark), [dark]);

  const [type, setType] = useState<string>('note');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [feelings, setFeelings] = useState<string[]>([]);
  const [hidden, setHidden] = useState(true);
  const [saved, setSaved] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const titleError = title.length > 0 && title.trim().length < 3;
  const toggleFeeling = (f: string) =>
    setFeelings((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));

  return (
    <PaperProvider theme={theme}>
      <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: theme.colors.surface }}>
        <Appbar.Header mode="small" statusBarHeight={0}>
          <Appbar.BackAction onPress={() => router.back()} accessibilityLabel="Go back" />
          <Appbar.Content title="Log a moment" />
          <Appbar.Action
            icon={dark ? 'white-balance-sunny' : 'weather-night'}
            onPress={() => setDark((d) => !d)}
            accessibilityLabel="Toggle dark mode"
          />
        </Appbar.Header>

        <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
          <SegmentedButtons
            value={type}
            onValueChange={setType}
            buttons={EVIDENCE_TYPES.map((t) => ({ value: t.value, label: t.label }))}
          />

          <View>
            <TextInput
              mode="outlined"
              label="Title"
              value={title}
              onChangeText={setTitle}
              error={titleError}
            />
            <HelperText type="error" visible={titleError}>
              Use at least 3 characters.
            </HelperText>
          </View>

          <View>
            <TextInput
              mode="outlined"
              label="What happened?"
              value={note}
              onChangeText={(t) => setNote(t.slice(0, MAX_NOTE_LENGTH))}
              multiline
              numberOfLines={5}
              style={{ minHeight: 120 }}
            />
            <HelperText type="info">
              {note.length}/{MAX_NOTE_LENGTH} · Only you can see this.
            </HelperText>
          </View>

          <View style={{ gap: 8 }}>
            <Text variant="titleSmall">How do you feel?</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {FEELINGS.map((f) => (
                <Chip
                  key={f}
                  mode="outlined"
                  selected={feelings.includes(f)}
                  showSelectedCheck
                  onPress={() => toggleFeeling(f)}>
                  {f}
                </Chip>
              ))}
            </View>
          </View>

          <List.Item
            title="Hide from recent moments"
            description="It stays in your case, but not on Home."
            onPress={() => setHidden((h) => !h)}
            right={() => <Switch value={hidden} onValueChange={setHidden} />}
            style={{ paddingHorizontal: 0 }}
          />

          <Card mode="outlined">
            <Card.Title title="Linked incident" subtitle="Tuesday 3 November, kitchen" />
            <Card.Actions>
              <Button mode="text" onPress={() => {}}>
                Change
              </Button>
            </Card.Actions>
          </Card>

          <View style={{ gap: 8 }}>
            <Button mode="contained" icon="lock" onPress={() => setSaved(true)}>
              Save securely
            </Button>
            <Button mode="outlined" onPress={() => setConfirmDiscard(true)}>
              Cancel
            </Button>
          </View>
        </ScrollView>

        <Portal>
          <Dialog visible={confirmDiscard} onDismiss={() => setConfirmDiscard(false)}>
            <Dialog.Title>Discard this note?</Dialog.Title>
            <Dialog.Content>
              <Text variant="bodyMedium">What you wrote will not be saved.</Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setConfirmDiscard(false)}>Keep editing</Button>
              <Button onPress={() => { setConfirmDiscard(false); router.back(); }}>Discard</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>

        <Snackbar visible={saved} onDismiss={() => setSaved(false)} duration={3000}>
          Saved to your case (demo, nothing was stored).
        </Snackbar>
      </SafeAreaView>
    </PaperProvider>
  );
}
