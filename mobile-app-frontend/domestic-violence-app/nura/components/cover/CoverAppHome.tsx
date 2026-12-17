import { useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { NOT_IN_DEMO, REC_HOLD_MS, type Habit } from '@/nura/state/mock-data';
import { useNura } from '@/nura/state/NuraProvider';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { ProgressRing } from '../ui';
import { FigmaHome, FigmaNewHabit } from './FigmaDesign';
import { NuraHome, NuraNewHabit } from './NuraDesign';
import type { FocusSession } from './shared';

/**
 * The disguise: an ordinary habit tracker that works, so it holds up when someone pokes around.
 * It never says "Nura". Demo controls switches between two looks (A · Nura style, B · Figma style);
 * the secret gestures are here, so both behave the same.
 *
 * The progress ring is the secret door; the screen decides what it does:
 *  onRingPress      a tap (the way in counts 3 of them)
 *  onRingLongPress  a hold of 3 seconds (the hidden recording)
 *  onRingPressIn / onRingPressOut   finger down / up on the ring (the hold practice's tips)
 *  onTouchElsewhere a touch anywhere else on the screen (the practices point back at the ring)
 *  ringOverlay      drawn over the ring: only the practices use it, for their tip and halo
 *  focus            a recording is on: the ring turns orange and a "Focus session" timer runs
 *  onSettings       opens the cover app's own Settings (the practices leave it out, to stay on the practice)
 *  topInset         height of the phone's status bar, when the screen runs up behind it
 * A wrong try on the ring shows nothing, so it just looks like touching a ring.
 */
export function CoverAppHome({
  onRingPress,
  onRingLongPress,
  onRingPressIn,
  onRingPressOut,
  onTouchElsewhere,
  ringOverlay,
  focus,
  onSettings,
  topInset = 0,
}: {
  onRingPress: () => void;
  onRingLongPress?: () => void;
  onRingPressIn?: () => void;
  onRingPressOut?: () => void;
  onTouchElsewhere?: () => void;
  ringOverlay?: ReactNode;
  focus?: FocusSession | null;
  onSettings?: () => void;
  topInset?: number;
}) {
  const { habits, addHabit, showToast } = useNura();
  const { ui, coverDesign } = useNuraTheme();
  const [adding, setAdding] = useState(false);
  // Set when a touch lands on the ring, so the touch's end can tell "ring" from "elsewhere".
  const onRing = useRef(false);
  const done = habits.filter((h) => h.done).length;

  const Home = coverDesign === 'nura' ? NuraHome : FigmaHome;
  const NewHabit = coverDesign === 'nura' ? NuraNewHabit : FigmaNewHabit;
  const save = (habit: Habit) => {
    addHabit(habit);
    setAdding(false);
    showToast('Habit saved');
  };

  return (
    <View
      className="flex-1 bg-nura-bg"
      onTouchEnd={() => {
        if (!onRing.current) onTouchElsewhere?.();
        onRing.current = false;
      }}>
      <Home
        topInset={topInset}
        focus={focus}
        onAdd={() => setAdding(true)}
        onTab={(tab) => (tab === 'Settings' && onSettings ? onSettings() : showToast(NOT_IN_DEMO))}
        ring={
          <View>
            <Pressable
              onPress={onRingPress}
              onLongPress={onRingLongPress}
              delayLongPress={REC_HOLD_MS}
              hitSlop={10}
              onPressIn={() => {
                onRing.current = true;
                onRingPressIn?.();
              }}
              onPressOut={onRingPressOut}
              accessibilityLabel={`${done} of ${habits.length} habits done`}>
              <ProgressRing done={done} total={habits.length} color={focus?.running ? ui.coverFocus : undefined} />
            </Pressable>
            {ringOverlay}
          </View>
        }
      />
      {adding && <NewHabit onClose={() => setAdding(false)} onSave={save} />}
    </View>
  );
}
