import { useRef, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HABITS, NOT_IN_DEMO, REC_HOLD_MS } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { Card, Checkbox, Chip, Content, Icon, ProgressRing, SectionLabel, TopBar, type IconName } from '../ui';

const COVER_TABS: { label: string; icon: IconName }[] = [
  { label: 'Home', icon: 'home' },
  { label: 'Insights', icon: 'insights' },
  { label: 'Journal', icon: 'book' },
  { label: 'Settings', icon: 'settings' },
];

/**
 * The disguise: an ordinary habit tracker that works, so it holds up when someone pokes around.
 * It never says "Nura". The progress ring is the secret door; the screen decides what it does:
 *  onRingPress      a tap (the way in counts 3 of them)
 *  onRingLongPress  a hold of 3 seconds (the hidden recording)
 *  onRingPressIn / onRingPressOut   finger down / up on the ring (the hold practice's tips)
 *  onTouchElsewhere a touch anywhere else on the screen (the practices point back at the ring)
 *  ringOverlay      drawn over the ring: only the practices use it, for their tip and halo
 * In the real cover app nothing on screen reacts to any of this, so a wrong try just looks like
 * touching a ring.
 */
export function CoverAppHome({
  name,
  onRingPress,
  onRingLongPress,
  onRingPressIn,
  onRingPressOut,
  onTouchElsewhere,
  ringOverlay,
}: {
  name: string;
  onRingPress: () => void;
  onRingLongPress?: () => void;
  onRingPressIn?: () => void;
  onRingPressOut?: () => void;
  onTouchElsewhere?: () => void;
  ringOverlay?: ReactNode;
}) {
  const { showToast } = useNura();
  const insets = useSafeAreaInsets();
  const [habits, setHabits] = useState(HABITS);
  const done = habits.filter((h) => h.done).length;
  const left = habits.length - done;
  const toggle = (i: number) => setHabits((cur) => cur.map((h, j) => (j === i ? { ...h, done: !h.done } : h)));
  // Set when a touch lands on the ring, so the touch's end can tell "ring" from "elsewhere".
  const onRing = useRef(false);

  return (
    <View
      className="flex-1"
      onTouchEnd={() => {
        if (!onRing.current) onTouchElsewhere?.();
        onRing.current = false;
      }}>
      <TopBar title={name} />
      <Content>
        <Card row className="z-10 gap-4">
          <View className="z-10">
            <Pressable
              onPress={onRingPress}
              onLongPress={onRingLongPress}
              delayLongPress={REC_HOLD_MS}
              onPressIn={() => {
                onRing.current = true;
                onRingPressIn?.();
              }}
              onPressOut={onRingPressOut}
              accessibilityLabel={`${done} of ${habits.length} habits done`}>
              <ProgressRing done={done} total={habits.length} />
            </Pressable>
            {ringOverlay}
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-manrope-semibold text-[15px] text-nura-on-surface">
              {done} of {habits.length} habits done
            </Text>
            <Text className="font-manrope text-[12px] text-nura-on-surface-var">
              {left === 0 ? 'All done for today' : `${left} remaining today`}
            </Text>
            <Text className="font-manrope text-[12px] text-nura-on-surface">12-day streak · keep it up!</Text>
          </View>
        </Card>
        <SectionLabel>{"Today's habits"}</SectionLabel>
        {habits.map((h, i) => (
          <Pressable
            key={h.name}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: h.done }}
            onPress={() => toggle(i)}
            className="min-h-[58px] flex-row items-center gap-3 rounded-xl bg-nura-container px-3.5 py-2 active:bg-nura-container-high">
            <Checkbox checked={h.done} />
            <Text className="flex-1 font-manrope text-[15px] text-nura-on-surface">{h.name}</Text>
            {h.done && <Chip variant="solid">Done</Chip>}
          </Pressable>
        ))}
      </Content>
      {/* The cover app's own tabs, with no Hide: this is the cover app. Only Home is built. */}
      <View style={{ paddingBottom: Math.max(insets.bottom, 12) }} className="flex-row bg-nura-container px-2 pt-3">
        {COVER_TABS.map((t, i) => (
          <Pressable
            key={t.label}
            onPress={() => i > 0 && showToast(NOT_IN_DEMO)}
            className="min-h-[48px] flex-1 items-center gap-1">
            <View className={`h-8 w-16 items-center justify-center rounded-2xl ${i === 0 ? 'bg-nura-primary-container' : ''}`}>
              <Icon name={t.icon} role={i === 0 ? 'onPrimaryContainer' : 'onSurfaceVar'} />
            </View>
            <Text className={`text-[12px] ${i === 0 ? 'font-manrope-semibold text-nura-on-surface' : 'font-manrope text-nura-on-surface-var'}`}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
