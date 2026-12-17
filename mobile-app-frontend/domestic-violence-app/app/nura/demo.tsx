// Development · Demo controls: colour scheme switcher, every component, jump to any screen.
// Same idea as the hidden "Test options" panel in the clickable prototype.
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ContrastCheck, EmergencyCard } from '@/nura/components';
import {
  Body, CardTitle,
  Button,
  Card,
  Checkbox,
  Chevron,
  Chip,
  Content,
  Hint,
  ListRow,
  Muted,
  ProgressBar,
  ProgressRing,
  Screen,
  SectionLabel,
  SuccessCheck,
  Switch,
  TextField,
  Title,
  TopBar,
} from '@/nura/components/ui';
import { back, go, startFresh, type RouteName } from '@/nura/navigation';
import { useNura, type SimulatedFailure } from '@/nura/state/NuraProvider';
import { SCHEME_IDS, SCHEMES, type CoverBackdrop, type CoverDesign, type NavTint } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

const JUMPS: [RouteName, string][] = [
  ['welcome', 'Setup'],
  ['permissions', 'Allow recording'],
  ['signIn', 'Sign in'],
  ['cover', 'Cover app (quick exit)'],
  ['home', 'Home'],
  ['case', 'Saved'],
  ['resources', 'Resources'],
  ['settings', 'Settings'],
];

const FAILURES: [SimulatedFailure, string][] = [
  ['off', 'Off'],
  ['mic', 'Mic denied'],
  ['camera', 'Camera denied'],
  ['upload', 'Not saved'],
  ['password', 'Sign-in failed'],
];

const NAV_TINTS: [NavTint, string][] = [
  ['plain', 'A · No tint'],
  ['tinted', 'B · Secondary tint'],
];

const COVER_DESIGNS: [CoverDesign, string][] = [
  ['nura', 'A · Nura style'],
  ['figma', 'B · Figma style'],
];

const BACKDROPS: [CoverBackdrop, string][] = [
  ['on', 'On'],
  ['off', 'Off'],
];

/** Choice chips: pressable chips where the chosen one is solid. */
function Choices<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {options.map(([v, label]) => (
        <Chip key={v} variant={v === value ? 'solid' : 'quiet'} onPress={() => onChange(v)}>
          {label}
        </Chip>
      ))}
    </View>
  );
}

function Swatch({ role, hex }: { role: string; hex: string }) {
  return (
    <View className="w-[30%] items-center gap-1">
      <View style={{ backgroundColor: hex }} className="h-10 w-full rounded-lg border border-nura-outline-var" />
      <Text className="font-manrope text-[10px] text-nura-on-surface-var">{role}</Text>
    </View>
  );
}

export default function DemoScreen() {
  const { schemeId, setSchemeId, colors, navTint, setNavTint, coverBackdrop, setCoverBackdrop, coverDesign, setCoverDesign } = useNuraTheme();
  const { simulate, setSimulate, clearEntries, resetEntries } = useNura();
  const [field, setField] = useState('');
  const [on, setOn] = useState(true);
  const [checked, setChecked] = useState(true);

  return (
    <Screen>
      <TopBar title="Demo controls" onBack={back} />
      <Content>
        <SectionLabel>Colour scheme</SectionLabel>
        <Choices
          value={schemeId}
          options={SCHEME_IDS.map((id) => [id, SCHEMES[id].label])}
          onChange={setSchemeId}
        />
        <Muted>{SCHEMES[schemeId].description}</Muted>
        <View className="flex-row flex-wrap justify-between gap-y-2">
          {(['bg', 'surface', 'primary', 'action', 'highlight', 'error'] as const).map((r) => (
            <Swatch key={r} role={r} hex={colors[r]} />
          ))}
        </View>
        <ContrastCheck schemeId={schemeId} />

        <SectionLabel>Nav bar tint</SectionLabel>
        <Choices value={navTint} options={NAV_TINTS} onChange={setNavTint} />
        <Hint className="text-left">
          A: clear glass, only the selected tab has the secondary colour. B: the whole bar tinted with the secondary colour.
        </Hint>

        <SectionLabel>Cover app design</SectionLabel>
        <Choices value={coverDesign} options={COVER_DESIGNS} onChange={setCoverDesign} />
        <Hint className="text-left">
          {"A: built from the app's own components. B: close to the Figma design. Both work the same."}
        </Hint>
        <Button variant="secondary" size="small" onPress={() => startFresh('cover')}>
          Open the cover app
        </Button>

        <SectionLabel>Cover app backdrop</SectionLabel>
        <Choices value={coverBackdrop} options={BACKDROPS} onChange={setCoverBackdrop} />
        <Hint className="text-left">The coloured block behind the greeting in the cover app.</Hint>

        <SectionLabel>Jump to</SectionLabel>
        <View className="flex-row flex-wrap gap-1.5">
          {JUMPS.map(([route, label]) => (
            <Chip key={route} variant="quiet" onPress={() => startFresh(route)}>
              {label}
            </Chip>
          ))}
          <Chip
            variant="quiet"
            onPress={() => {
              clearEntries();
              startFresh('case');
            }}>
            Saved, empty
          </Chip>
        </View>

        <SectionLabel>Show next failure</SectionLabel>
        <Choices value={simulate} options={FAILURES} onChange={setSimulate} />
        <Hint className="text-left">Shows once, the next time it happens, then switches itself off.</Hint>
        <Button variant="secondary" size="small" onPress={resetEntries}>
          Reset demo entries
        </Button>

        <View className="my-2 h-px bg-nura-outline-var" />
        <Title>Components</Title>

        <SectionLabel>Typography</SectionLabel>
        <Title>Title</Title>
        <Body strong>Body strong</Body>
        <Body>Body text</Body>
        <Muted>Muted text</Muted>
        <Hint>Hint text</Hint>

        <SectionLabel>Buttons</SectionLabel>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button icon="mic" size="large">
          With an icon
        </Button>
        <Button disabled>Disabled</Button>
        <View className="flex-row gap-2">
          <Button size="small" variant="secondary">
            Small
          </Button>
          <Button size="small">Small primary</Button>
        </View>

        <SectionLabel>Chips</SectionLabel>
        <View className="flex-row gap-2">
          <Chip>Default</Chip>
          <Chip variant="quiet">Quiet</Chip>
          <Chip variant="solid">Solid</Chip>
          <Chip variant="action">Action</Chip>
        </View>

        <SectionLabel>Cards</SectionLabel>
        <Card>
          <Body strong>Card</Body>
          <Muted>Surface with a subtle border</Muted>
        </Card>
        <Card strong>
          <CardTitle>Strong card</CardTitle>
          <Muted>Uses the highlight role</Muted>
        </Card>
        <EmergencyCard />

        <SectionLabel>Rows and controls</SectionLabel>
        <ListRow leading={{ icon: 'mic' }} title="Row with icon" sub="And a second line" trailing={<Chip>Saved</Chip>} onPress={() => {}} />
        <ListRow leading="radio" title="Selected choice" selected onPress={() => {}} />
        <ListRow title="Switch" trailing={<Switch value={on} onValueChange={setOn} />} />
        <ListRow title="Opens something" trailing={<Chevron />} onPress={() => {}} />
        <ListRow filled title="Filled row" trailing={<Checkbox checked={checked} />} onPress={() => setChecked((c) => !c)} />

        <SectionLabel>Inputs</SectionLabel>
        <TextField label="Email" value={field} onChangeText={setField} placeholder="name@example.com" />

        <SectionLabel>Progress and status</SectionLabel>
        <View className="flex-row items-center gap-4">
          <ProgressRing done={4} total={6} />
          <SuccessCheck size={48} />
          <ProgressBar value={0.6} className="flex-1" />
        </View>

        <Button variant="secondary" onPress={() => go('home')}>
          Open the app
        </Button>
      </Content>
    </Screen>
  );
}
