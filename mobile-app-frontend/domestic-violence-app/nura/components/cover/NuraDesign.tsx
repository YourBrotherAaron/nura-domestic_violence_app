// The cover app, look A · Nura style: the Figma design's ideas, built from the app's own components.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { NOT_IN_DEMO, type Habit } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { GlassTabs, useNavLayout } from '../GlassTabs';
import {
  Button,
  Card,
  Checkbox,
  Chip,
  Content,
  Dock,
  Icon,
  IconButton,
  ListGroup,
  ListRow,
  Muted,
  OverlayRoom,
  SectionLabel,
  TextField,
  Title,
  TopBar,
} from '../ui';
import {
  COVER_TABS,
  DAYS,
  FocusLine,
  greeting,
  habitsLeft,
  REPEATS,
  Sheet,
  today,
  useHabitForm,
  type CoverHomeProps,
  type NewHabitProps,
} from './shared';

/** Content's side padding, and how far the backdrop runs under the first habit: the gap plus half a row. */
const SIDE = 16;
const BACKDROP_OVERLAP = 12 + 58 / 2;

export function NuraHome({ ring, focus, onAdd, topInset }: CoverHomeProps) {
  const { habits, toggleHabit, showToast } = useNura();
  const { colors, ui, coverBackdrop } = useNuraTheme();
  const { bottom, room } = useNavLayout();
  const done = habits.filter((h) => h.done).length;
  const backdrop = coverBackdrop === 'on' ? ui.coverBackdrop : undefined;
  // on the backdrop, the grey of small text is too faint
  const onBackdrop = backdrop ? { color: colors.onPrimaryContainer } : undefined;

  return (
    <>
      <View style={{ paddingTop: topInset, backgroundColor: backdrop }}>
        <TopBar
          overline={<Muted style={onBackdrop}>{today()}</Muted>}
          title={greeting()}
          right={<IconButton icon="add" accessibilityLabel="New habit" onPress={onAdd} />}
        />
      </View>
      <OverlayRoom.Provider value={room}>
        <Content aboveDock>
          <View>
            {/* The backdrop goes on under the first habit, and above it for when the list is pulled down. */}
            {backdrop && (
              <View
                pointerEvents="none"
                style={{ position: 'absolute', top: -1000, left: -SIDE, right: -SIDE, bottom: -BACKDROP_OVERLAP, backgroundColor: backdrop }}
              />
            )}
            <SectionLabel style={onBackdrop}>{"Today's habits"}</SectionLabel>
          </View>
          <ListGroup>
            {habits.map((h, i) => (
              <ListRow
                key={i}
                leading={{ icon: h.icon }}
                title={h.name}
                sub={h.repeat}
                accessibilityRole="checkbox"
                selected={h.done}
                trailing={<Checkbox checked={h.done} />}
                onPress={() => toggleHabit(i)}
              />
            ))}
          </ListGroup>
        </Content>
        {/* Always in view, however long the list gets: this card holds the way back into Nura. */}
        <Dock>
          <Card elevated row>
            {ring}
            <View className="flex-1 gap-0.5">
              <Text className="font-manrope-semibold text-[15px] text-nura-on-surface">
                {done} of {habits.length} done today
              </Text>
              {focus ? <FocusLine focus={focus} /> : <Muted>{habitsLeft(habits.length - done)}</Muted>}
            </View>
          </Card>
        </Dock>
      </OverlayRoom.Provider>

      {/* The cover app's own tabs, with no Hide: this is the cover app. Only Home is built. */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 10, right: 10, bottom }} className="flex-row">
        <GlassTabs tabs={COVER_TABS} active="Home" onPress={(tab) => tab !== 'Home' && showToast(NOT_IN_DEMO)} />
      </View>
    </>
  );
}

const ICONS: { icon: Habit['icon']; label: string }[] = [
  { icon: 'water-drop', label: 'Drop' },
  { icon: 'local-cafe', label: 'Cup' },
  { icon: 'eco', label: 'Leaf' },
  { icon: 'favorite', label: 'Heart' },
  { icon: 'bedtime', label: 'Moon' },
  { icon: 'music-note', label: 'Music' },
];

export function NuraNewHabit({ onClose, onSave }: NewHabitProps) {
  const form = useHabitForm();
  const [icon, setIcon] = useState<Habit['icon']>(ICONS[0].icon);

  return (
    <Sheet onClose={onClose} className="px-4">
      <View className="h-1 w-8 self-center rounded-full bg-nura-outline" />
      <Title className="mb-2">New habit</Title>
      <TextField label="Habit name" value={form.name} onChangeText={form.setName} placeholder="Drink herbal tea" maxLength={40} />

      <SectionLabel>Icon</SectionLabel>
      <View accessibilityRole="radiogroup" className="flex-row justify-between">
        {ICONS.map((o) => {
          const on = o.icon === icon;
          return (
            // the same look as a selected row: highlight with a primary border
            <Pressable
              key={o.icon}
              accessibilityRole="radio"
              accessibilityLabel={o.label}
              accessibilityState={{ checked: on }}
              onPress={() => setIcon(o.icon)}
              className={`h-12 w-12 items-center justify-center rounded-xl border ${
                on ? 'border-nura-primary bg-nura-highlight' : 'border-nura-outline-var bg-nura-surface'
              }`}>
              <Icon name={o.icon} role="primary" />
            </Pressable>
          );
        })}
      </View>

      <SectionLabel>Repeat</SectionLabel>
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-1.5">
        {REPEATS.map((r) => (
          <Chip key={r} variant={r === form.repeat ? 'solid' : 'quiet'} choice="radio" onPress={() => form.setRepeat(r)}>
            {r}
          </Chip>
        ))}
      </View>
      {form.repeat === 'Custom' && (
        <View className="flex-row flex-wrap gap-1.5">
          {DAYS.map((d) => (
            <Chip key={d} variant={form.days.includes(d) ? 'solid' : 'quiet'} choice="checkbox" onPress={() => form.toggleDay(d)}>
              {d}
            </Chip>
          ))}
        </View>
      )}

      <View className="mt-2 gap-3">
        <Button disabled={!form.ready} onPress={() => onSave(form.build({ icon }))}>
          Save habit
        </Button>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
      </View>
    </Sheet>
  );
}
