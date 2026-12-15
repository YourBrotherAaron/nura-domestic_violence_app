import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';

import { useM3Colors } from './theme';

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

function IconButton({ icon, label, onPress }: { icon: Icon; label: string; onPress: () => void }) {
  const c = useM3Colors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      className="h-12 w-12 items-center justify-center rounded-full active:bg-m3-on-surface/10">
      <MaterialCommunityIcons name={icon} size={24} color={c.onSurfaceVariant} />
    </Pressable>
  );
}

export function M3TopAppBar({
  title,
  onBack,
  action,
}: {
  title: string;
  onBack: () => void;
  action?: { icon: Icon; label: string; onPress: () => void };
}) {
  return (
    <View className="h-16 flex-row items-center px-1">
      <IconButton icon="arrow-left" label="Go back" onPress={onBack} />
      <Text accessibilityRole="header" className="flex-1 px-1 font-manrope-medium text-[22px] text-m3-on-surface">
        {title}
      </Text>
      {action && <IconButton {...action} />}
    </View>
  );
}
