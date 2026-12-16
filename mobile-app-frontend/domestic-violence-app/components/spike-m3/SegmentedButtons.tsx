import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useM3Colors } from './theme';

export function M3SegmentedButtons({
  value,
  onValueChange,
  buttons,
}: {
  value: string;
  onValueChange: (v: string) => void;
  buttons: readonly { value: string; label: string }[];
}) {
  const c = useM3Colors();
  return (
    <View accessibilityRole="radiogroup" className="h-10 flex-row overflow-hidden rounded-full border border-m3-outline">
      {buttons.map((b, i) => {
        const selected = b.value === value;
        return (
          <Pressable
            key={b.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onValueChange(b.value)}
            className={`flex-1 flex-row items-center justify-center gap-1 ${i > 0 ? 'border-l border-m3-outline' : ''} ${
              selected ? 'bg-m3-secondary-container' : ''
            }`}>
            {selected && <MaterialCommunityIcons name="check" size={16} color={c.onSecondaryContainer} />}
            <Text className={`font-manrope-semibold text-sm ${selected ? 'text-m3-on-secondary-container' : 'text-m3-on-surface'}`}>
              {b.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
