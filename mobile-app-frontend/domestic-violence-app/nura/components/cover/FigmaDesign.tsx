// The cover app, look B · Figma style: close to the teammate's design (separate habit cards, round
// checks, habits with their own colour), in the app's colours. Kept to compare with A; if A stays,
// delete this file, HABIT_COLORS and the coverDesign switch.
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NOT_IN_DEMO, type Habit } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { HABIT_COLORS, withAlpha, type HabitColor } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Button, Icon, IconButton, TextField } from '../ui';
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

const ROW_HEIGHT = 58;
const ROW_GAP = 8;

export function FigmaHome({ ring, focus, onAdd, topInset }: CoverHomeProps) {
  const { habits, toggleHabit, showToast } = useNura();
  const { colors, ui, coverBackdrop } = useNuraTheme();
  const insets = useSafeAreaInsets();
  const done = habits.filter((h) => h.done).length;
  const backdrop = coverBackdrop === 'on' ? ui.coverBackdrop : undefined;
  const headerText = { color: backdrop ? colors.onPrimaryContainer : colors.onSurfaceVar };

  return (
    <>
      <View style={{ height: topInset, backgroundColor: backdrop }} />
      <ScrollView className="flex-1" contentContainerStyle={{ gap: ROW_GAP, paddingHorizontal: 16, paddingBottom: 12 }}>
        <View className="pb-1 pt-3">
          {/* Ends halfway the first habit, and runs on above the screen for when the list is pulled down. */}
          {backdrop && (
            <View
              pointerEvents="none"
              style={{ position: 'absolute', top: -1000, left: -16, right: -16, bottom: -(ROW_GAP + ROW_HEIGHT / 2), backgroundColor: backdrop }}
            />
          )}
          <View className="flex-row items-center">
            <View className="flex-1">
              <Text style={headerText} className="font-manrope-medium text-[12px]">
                {today()}
              </Text>
              <Text accessibilityRole="header" className="font-manrope text-[27px] leading-9 text-nura-on-surface">
                {greeting()}
              </Text>
            </View>
            <IconButton icon="add" accessibilityLabel="New habit" onPress={onAdd} />
          </View>
          <Text style={headerText} className="mt-6 font-manrope-semibold text-[12px] uppercase tracking-wider">
            {"Today's habits"}
          </Text>
        </View>
        {habits.map((h, i) => (
          <HabitCard key={i} habit={h} onPress={() => toggleHabit(i)} />
        ))}
      </ScrollView>

      {/* Always in view, however long the list gets: this card holds the way back into Nura. */}
      <View className="px-4 pb-3 pt-1">
        <View
          style={{ backgroundColor: ui.summary, boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.12)' }}
          className="flex-row items-center gap-4 rounded-3xl border border-nura-outline-var p-4">
          {ring}
          <View className="flex-1 gap-0.5">
            <Text className="font-manrope-semibold text-[16px] text-nura-on-surface">
              {done} of {habits.length} done today
            </Text>
            {focus ? (
              <FocusLine focus={focus} />
            ) : (
              <Text style={{ color: ui.strongMuted }} className="font-manrope text-[13px]">
                {habitsLeft(habits.length - done)}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="px-4">
        <View
          accessibilityRole="tablist"
          style={{ boxShadow: ui.glassShadow }}
          className="flex-row rounded-full border border-nura-outline-var bg-nura-surface p-1">
          {COVER_TABS.map(({ tab, icon }) => {
            const on = tab === 'Home';
            return (
              <Pressable
                key={tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => !on && showToast(NOT_IN_DEMO)}
                style={on ? { backgroundColor: colors.primaryContainer, borderWidth: 1, borderColor: withAlpha(colors.primary, 0.35) } : undefined}
                className="min-h-[50px] flex-1 items-center justify-center rounded-full pb-[5px] pt-1">
                <Icon name={icon} role={on ? 'onPrimaryContainer' : 'onSurface'} />
                <Text
                  numberOfLines={1}
                  className={`font-manrope-medium text-[12px] ${on ? 'text-nura-on-primary-container' : 'text-nura-on-surface'}`}>
                  {tab}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

function HabitCard({ habit, onPress }: { habit: Habit; onPress: () => void }) {
  const { colors } = useNuraTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: habit.done }}
      onPress={onPress}
      style={{ minHeight: ROW_HEIGHT }}
      className="flex-row items-center gap-3 rounded-2xl border border-nura-outline-var bg-nura-surface px-3 py-2 active:bg-nura-container">
      <HabitIcon icon={habit.icon} color={habit.color} />
      <View className="flex-1">
        <Text className="font-manrope-semibold text-[15px] text-nura-on-surface">{habit.name}</Text>
        <Text className="font-manrope text-[12px] text-nura-on-surface-var">{habit.repeat}</Text>
      </View>
      <View
        style={habit.done ? { backgroundColor: colors.primary } : { borderWidth: 2, borderColor: colors.outline }}
        className="h-7 w-7 items-center justify-center rounded-full">
        {habit.done && <Icon name="check" size={18} role="onPrimary" />}
      </View>
    </Pressable>
  );
}

/** A habit's icon in a circle, in a light tint of its own colour (the brand green without one). */
function HabitIcon({ icon, color, size = 36 }: { icon: Habit['icon']; color?: HabitColor; size?: number }) {
  const { colors } = useNuraTheme();
  const own = color && HABIT_COLORS[color];
  return (
    <View
      style={{ width: size, height: size, backgroundColor: own ? withAlpha(own, 0.18) : colors.highlight }}
      className="items-center justify-center rounded-full">
      <Icon name={icon} size={20} role="primary" color={own} />
    </View>
  );
}

const LOOKS: { icon: Habit['icon']; color: HabitColor; label: string }[] = [
  { icon: 'water-drop', color: 'blue', label: 'Drop, blue' },
  { icon: 'eco', color: 'green', label: 'Leaf, green' },
  { icon: 'local-cafe', color: 'ochre', label: 'Cup, ochre' },
  { icon: 'favorite', color: 'rose', label: 'Heart, rose' },
  { icon: 'bedtime', color: 'violet', label: 'Moon, violet' },
  { icon: 'music-note', color: 'slate', label: 'Music, grey' },
];

export function FigmaNewHabit({ onClose, onSave }: NewHabitProps) {
  const { colors } = useNuraTheme();
  const form = useHabitForm();
  const [look, setLook] = useState(0);
  const { icon, color } = LOOKS[look];
  const choice = (on: boolean) => ({
    backgroundColor: on ? colors.primaryContainer : 'transparent',
    borderColor: on ? colors.primaryContainer : colors.outline,
  });
  const choiceText = (on: boolean) => (on ? 'text-nura-on-primary-container' : 'text-nura-on-surface-var');

  return (
    <Sheet onClose={onClose} className="px-6">
      <View className="h-1 w-8 rounded-full bg-nura-outline" />
      <Text accessibilityRole="header" className="mb-2 font-manrope text-[22px] text-nura-on-surface">
        New habit
      </Text>
      <TextField label="Habit name" value={form.name} onChangeText={form.setName} placeholder="Drink herbal tea" maxLength={40} />

      <Text className="font-manrope-semibold text-[14px] text-nura-on-surface-var">Icon & colour</Text>
      <View accessibilityRole="radiogroup" className="flex-row justify-between">
        {LOOKS.map((l, i) => (
          <Pressable
            key={l.label}
            accessibilityRole="radio"
            accessibilityLabel={l.label}
            accessibilityState={{ checked: i === look }}
            hitSlop={4}
            onPress={() => setLook(i)}
            style={{ borderColor: i === look ? colors.onSurface : 'transparent' }}
            className="rounded-full border-2">
            <HabitIcon icon={l.icon} color={l.color} size={38} />
          </Pressable>
        ))}
      </View>

      <Text className="font-manrope-semibold text-[14px] text-nura-on-surface-var">Repeat</Text>
      <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
        {REPEATS.map((r) => {
          const on = r === form.repeat;
          return (
            <Pressable
              key={r}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              hitSlop={5}
              onPress={() => form.setRepeat(r)}
              style={choice(on)}
              className="h-9 flex-row items-center gap-1.5 rounded-lg border px-3.5">
              {on && <Icon name="check" size={18} role="onPrimaryContainer" />}
              <Text className={`font-manrope-medium text-[14px] ${choiceText(on)}`}>{r}</Text>
            </Pressable>
          );
        })}
      </View>
      {form.repeat === 'Custom' && (
        <View className="flex-row justify-between">
          {DAYS.map((d) => {
            const on = form.days.includes(d);
            return (
              <Pressable
                key={d}
                accessibilityRole="checkbox"
                accessibilityLabel={d}
                accessibilityState={{ checked: on }}
                onPress={() => form.toggleDay(d)}
                style={choice(on)}
                className="h-10 w-10 items-center justify-center rounded-full border">
                <Text className={`font-manrope-medium text-[12px] ${choiceText(on)}`}>{d}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View className="mt-1 flex-row items-center justify-end gap-3">
        <Pressable accessibilityRole="button" onPress={onClose} className="min-h-[44px] justify-center px-4 active:opacity-70">
          <Text className="font-manrope-medium text-[14px] text-nura-on-surface-var">Cancel</Text>
        </Pressable>
        <Button fullWidth={false} disabled={!form.ready} onPress={() => onSave(form.build({ icon, color }))}>
          Save habit
        </Button>
      </View>
    </Sheet>
  );
}
