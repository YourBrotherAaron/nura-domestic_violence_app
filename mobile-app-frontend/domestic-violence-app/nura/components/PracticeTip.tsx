import { useEffect, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { RING_SIZE } from './ui';

/** The halo sits 8 px around the ring in the cover app. */
const HALO = RING_SIZE + 16;

/**
 * Drawn over the progress ring while practising (round 1 only):
 *  pulse  a halo around the ring that pulses, to point at it
 *  text   a tooltip above the ring, its arrow pointing down at it. Left-aligned to the ring:
 *         centred, it would run off the screen.
 */
export function PracticeTip({ text, pulse }: { text: string | null; pulse?: boolean }) {
  const { colors } = useNuraTheme();
  const [fade] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (!pulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(fade, { toValue: 0.45, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, fade]);

  return (
    <>
      {pulse && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: (RING_SIZE - HALO) / 2,
            top: (RING_SIZE - HALO) / 2,
            width: HALO,
            height: HALO,
            borderRadius: HALO / 2,
            borderWidth: 3,
            borderColor: colors.outlineVar,
            opacity: fade,
          }}
        />
      )}
      {text && (
        <View pointerEvents="none" style={{ position: 'absolute', left: -6, bottom: RING_SIZE + 14 }} className="z-10 w-[280px] items-start">
          <View className="absolute -bottom-1.5 left-[32px] h-0 w-0 border-x-[6px] border-t-[6px] border-x-transparent border-t-nura-inverse" />
          <View accessibilityLiveRegion="polite" className="rounded-[10px] bg-nura-inverse px-3 py-[7px]">
            <Text className="font-manrope-semibold text-[13px] text-nura-on-inverse">{text}</Text>
          </View>
        </View>
      )}
    </>
  );
}
