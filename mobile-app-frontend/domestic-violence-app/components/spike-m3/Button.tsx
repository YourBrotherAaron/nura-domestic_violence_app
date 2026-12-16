import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text } from 'react-native';

import { useM3Colors } from './theme';

type Variant = 'filled' | 'outlined' | 'text';

const container: Record<Variant, string> = {
  filled: 'bg-m3-primary',
  outlined: 'border border-m3-outline',
  text: 'px-3',
};
const label: Record<Variant, string> = {
  filled: 'text-m3-on-primary',
  outlined: 'text-m3-primary',
  text: 'text-m3-primary',
};

export function M3Button({
  variant = 'filled',
  icon,
  onPress,
  children,
  disabled,
}: {
  variant?: Variant;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress?: () => void;
  children: string;
  disabled?: boolean;
}) {
  const c = useM3Colors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={{ color: c.onSurface + '1F' }}
      className={`h-10 flex-row items-center justify-center gap-2 overflow-hidden rounded-full px-6 active:opacity-80 ${container[variant]} ${disabled ? 'opacity-40' : ''}`}>
      {icon && (
        <MaterialCommunityIcons
          name={icon}
          size={18}
          color={variant === 'filled' ? c.onPrimary : c.primary}
        />
      )}
      <Text className={`font-manrope-semibold text-sm ${label[variant]}`}>{children}</Text>
    </Pressable>
  );
}
