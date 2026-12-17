import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, BackHandler, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Habit } from '@/nura/state/mock-data';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Icon, type IconName } from '../ui';

/** What the two looks of the cover app share. */

/** A recording, as the cover app shows it: an ordinary focus timer. */
export type FocusSession = { seconds: () => number; running: boolean };

export type CoverHomeProps = {
  /** the progress ring with the secret gestures on it */
  ring: ReactNode;
  focus?: FocusSession | null;
  onAdd: () => void;
  topInset: number;
};
export type NewHabitProps = { onClose: () => void; onSave: (habit: Habit) => void };

export type CoverTab = 'Home' | 'Insights' | 'Journal' | 'Settings';
export const COVER_TABS: { tab: CoverTab; icon: IconName }[] = [
  { tab: 'Home', icon: 'home' },
  { tab: 'Insights', icon: 'bar-chart' },
  { tab: 'Journal', icon: 'book' },
  { tab: 'Settings', icon: 'settings' },
];

export const greeting = () => {
  const hour = new Date().getHours();
  return hour < 5 || hour >= 18 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon';
};

/** "Wednesday, 16 December" */
export const today = () => {
  const d = new Date();
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
};

export const habitsLeft = (left: number) =>
  left === 0 ? 'All done for today' : `${left} ${left === 1 ? 'habit' : 'habits'} left · you got this`;

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/** "Focus session · 00:42": the recording's timer, in the cover app's words. */
export function FocusLine({ focus }: { focus: FocusSession }) {
  const [seconds, setSeconds] = useState(focus.seconds);
  const read = useRef(focus.seconds);
  useEffect(() => {
    read.current = focus.seconds;
  });
  useEffect(() => {
    if (!focus.running) return;
    const t = setInterval(() => setSeconds(read.current()), 250);
    return () => clearInterval(t);
  }, [focus.running]);
  return (
    <View className="flex-row items-center gap-1">
      <Icon name="timer" size={14} />
      <Text className="font-manrope-medium text-[12px] leading-4 text-nura-on-surface">
        {focus.running ? 'Focus session' : 'Focus paused'} · {mmss(seconds)}
      </Text>
    </View>
  );
}

export const REPEATS = ['Every day', 'Weekdays', 'Custom'] as const;
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** The name and repeat of a new habit. `build` returns the habit, with the look the design picked. */
export function useHabitForm() {
  const [name, setName] = useState('');
  const [repeat, setRepeat] = useState<(typeof REPEATS)[number]>('Every day');
  const [days, setDays] = useState(['Mon', 'Wed', 'Fri']);
  return {
    name,
    setName,
    repeat,
    setRepeat,
    days,
    toggleDay: (d: string) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d])),
    ready: name.trim() !== '' && (repeat !== 'Custom' || days.length > 0),
    build: (look: Pick<Habit, 'icon' | 'color'>): Habit => ({
      ...look,
      name: name.trim(),
      repeat: repeat !== 'Custom' ? repeat : days.length === 7 ? 'Every day' : DAYS.filter((d) => days.includes(d)).join(', '),
      done: false,
    }),
  };
}

/**
 * A Material 3 bottom sheet. Drawn inside the screen rather than in a Modal, because on web a Modal
 * sits outside the theme and loses its colours.
 */
export function Sheet({ onClose, className = '', children }: { onClose: () => void; className?: string; children: ReactNode }) {
  const { colors } = useNuraTheme();
  const insets = useSafeAreaInsets();
  const [slide] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [slide]);

  // Android's back button closes the panel instead of leaving the screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 20, justifyContent: 'flex-end' }}>
      <Pressable accessibilityLabel="Close" onPress={onClose} className="absolute inset-0 bg-black/40" />
      <Animated.View
        accessibilityViewIsModal
        style={{
          flexShrink: 1,
          overflow: 'hidden',
          backgroundColor: colors.bg,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          opacity: slide,
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }],
        }}>
        <ScrollView
          style={{ flexGrow: 0 }}
          keyboardShouldPersistTaps="handled"
          contentContainerClassName={`gap-3 pt-3 ${className}`}
          contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 12) }}>
          {children}
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}
