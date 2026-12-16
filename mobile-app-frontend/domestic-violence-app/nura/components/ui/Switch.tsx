import { Pressable, View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

/** Material 3 style switch. On = the primary role (orange with a white knob in the dark scheme). */
export function Switch({
  value,
  onValueChange,
  accessibilityLabel,
}: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  accessibilityLabel?: string;
}) {
  const { ui } = useNuraTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      hitSlop={8}
      onPress={() => onValueChange(!value)}
      style={value ? { backgroundColor: ui.switchOn, borderColor: ui.switchOn } : undefined}
      className={`h-8 w-[52px] justify-center rounded-full border-2 ${value ? '' : 'border-nura-outline bg-nura-container-high'}`}>
      <View
        style={value ? { backgroundColor: ui.switchKnobOn } : undefined}
        className={`rounded-full ${value ? 'ml-[22px] h-6 w-6' : 'ml-1.5 h-4 w-4 bg-nura-outline'}`}
      />
    </Pressable>
  );
}
