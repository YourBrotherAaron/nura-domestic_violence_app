import { Pressable, Switch, Text, View } from 'react-native';

import { useM3Colors } from './theme';

/** Uses the platform Switch: it looks iOS-style on iPhone, not like an M3 switch. */
export function M3SwitchRow({
  title,
  description,
  value,
  onValueChange,
}: {
  title: string;
  description?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
}) {
  const c = useM3Colors();
  return (
    <Pressable onPress={() => onValueChange(!value)} className="flex-row items-center gap-4 py-2">
      <View className="flex-1">
        <Text className="font-manrope text-base text-m3-on-surface">{title}</Text>
        {description && <Text className="font-manrope text-sm text-m3-on-surface-variant">{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={title}
        trackColor={{ true: c.primary, false: c.surfaceContainerHighest }}
        thumbColor={value ? c.onPrimary : c.outline}
        ios_backgroundColor={c.surfaceContainerHighest}
      />
    </Pressable>
  );
}
