import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import { useM3Colors } from './theme';

export function M3FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const c = useM3Colors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={`h-8 flex-row items-center gap-1 rounded-lg px-3 ${
        selected ? 'bg-m3-secondary-container' : 'border border-m3-outline'
      }`}>
      {selected && <MaterialCommunityIcons name="check" size={18} color={c.onSecondaryContainer} />}
      <Text className={`font-manrope-medium text-sm ${selected ? 'text-m3-on-secondary-container' : 'text-m3-on-surface-variant'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
