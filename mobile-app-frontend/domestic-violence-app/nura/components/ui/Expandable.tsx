import { useEffect, useState, type ReactNode } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const TIMING = { duration: 300, easing: Easing.out(Easing.cubic) };

/**
 * The part of a card that slides open in place (entry details, Resources).
 *
 * One value (0 closed, 1 open) drives both the height and the fade, so the content can never show
 * ahead of the card or flicker. LayoutAnimation did both on phones, because it animates them apart.
 * With reduce motion on, it opens and closes at once. Closed, the content is not rendered, so
 * screen readers and the keyboard skip it.
 */
export function Expandable({ open, children }: { open: boolean; children: ReactNode }) {
  const [rendered, setRendered] = useState(open);
  if (open && !rendered) setRendered(true);

  const progress = useSharedValue(open ? 1 : 0);
  const height = useSharedValue(0);

  useEffect(() => {
    if (!open) {
      progress.set(
        withTiming(0, TIMING, (finished) => {
          if (finished) scheduleOnRN(setRendered, false);
        })
      );
    } else if (height.get() > 0) {
      progress.set(withTiming(1, TIMING));
    } // the first time, onLayout starts it: the height is not known before that
  }, [open, progress, height]);

  const onLayout = (e: LayoutChangeEvent) => {
    const first = height.get() === 0;
    height.set(e.nativeEvent.layout.height);
    if (first && open) progress.set(withTiming(1, TIMING));
  };

  const clip = useAnimatedStyle(() => ({ height: height.get() * progress.get() }));
  const fade = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0.3, 1], [0, 1], 'clamp') }));

  // sizes in style: className is not applied to an Animated.View on web
  return (
    <Animated.View style={[{ overflow: 'hidden' }, clip]}>
      {rendered && (
        <Animated.View onLayout={onLayout} style={[{ position: 'absolute', top: 0, left: 0, right: 0 }, fade]}>
          {children}
        </Animated.View>
      )}
    </Animated.View>
  );
}
