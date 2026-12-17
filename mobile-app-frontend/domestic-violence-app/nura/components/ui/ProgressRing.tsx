import Svg, { Circle } from 'react-native-svg';
import { Text, View } from 'react-native';

import { withAlpha } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

export const RING_SIZE = 64;
const R = 29;
const CIRC = 2 * Math.PI * R;

/** Circular progress, e.g. "4/6" habits in the cover app. `color` replaces the brand colour; its track is stronger, so it also shows at 0 done. */
export function ProgressRing({ done, total, color }: { done: number; total: number; color?: string }) {
  const { colors } = useNuraTheme();
  return (
    <View style={{ width: RING_SIZE, height: RING_SIZE }} className="items-center justify-center">
      <Svg width={RING_SIZE} height={RING_SIZE} viewBox="0 0 64 64" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={32} cy={32} r={R} fill="none" stroke={color ? withAlpha(color, 0.45) : colors.containerHigh} strokeWidth={6} />
        <Circle
          cx={32}
          cy={32}
          r={R}
          fill="none"
          stroke={color ?? colors.primary}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - done / total)}
        />
      </Svg>
      <Text className="font-manrope-bold text-[16px] text-nura-on-surface">
        {done}/{total}
      </Text>
    </View>
  );
}
