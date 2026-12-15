import Svg, { Circle } from 'react-native-svg';
import { Text, View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

const SIZE = 72;
const R = 28;
const CIRC = 2 * Math.PI * R;

/** Circular progress, e.g. "4/6" habits in the cover app. */
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const { colors } = useNuraTheme();
  return (
    <View style={{ width: SIZE, height: SIZE }} className="items-center justify-center">
      <Svg width={SIZE} height={SIZE} viewBox="0 0 72 72" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={36} cy={36} r={R} fill="none" stroke={colors.containerHigh} strokeWidth={6} />
        <Circle
          cx={36}
          cy={36}
          r={R}
          fill="none"
          stroke={colors.primary}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - done / total)}
        />
      </Svg>
      <Text className="font-manrope-bold text-[17px] text-nura-on-surface">
        {done}/{total}
      </Text>
    </View>
  );
}
