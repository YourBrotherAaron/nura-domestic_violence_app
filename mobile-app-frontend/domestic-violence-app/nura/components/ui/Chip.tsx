import { Pressable, Text, View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

export type ChipVariant = 'default' | 'quiet' | 'solid' | 'action';

const box: Record<ChipVariant, string> = {
  default: 'border-transparent',
  quiet: 'border-nura-outline-var',
  solid: 'bg-nura-primary-container border-nura-primary-container',
  action: 'border-nura-action-ink',
};
const text: Record<ChipVariant, string> = {
  default: '',
  quiet: 'text-nura-on-surface-var',
  solid: 'text-nura-on-primary-container',
  action: 'text-nura-action-ink',
};

/**
 * Small label. Pressable when onPress is given.
 *  default  status like "Saved" or "Chosen": the pale green of the summary card, dark green text
 *  quiet    outlined and grey
 *  solid    filled, e.g. a picked option
 *  action   outlined in the action colour, for something that starts an activity ("Try", "Call")
 */
export function Chip({
  children,
  variant = 'default',
  onPress,
  choice,
}: {
  children: string;
  variant?: ChipVariant;
  onPress?: () => void;
  /** the chip is one of a set to pick from (solid = picked); only changes what a screen reader says */
  choice?: 'radio' | 'checkbox';
}) {
  const { ui } = useNuraTheme();
  const status = variant === 'default';
  const className = `self-center rounded-lg border px-2.5 py-1 ${box[variant]} ${onPress ? 'min-h-[32px] justify-center active:opacity-70' : ''}`;
  const label = (
    <Text style={status ? { color: ui.chipText } : undefined} className={`font-manrope-medium text-[12px] ${text[variant]}`}>
      {children}
    </Text>
  );
  const style = status ? { backgroundColor: ui.chipBg } : undefined;
  return onPress ? (
    <Pressable
      accessibilityRole={choice ?? 'button'}
      accessibilityState={choice ? { checked: variant === 'solid' } : undefined}
      onPress={onPress}
      style={style}
      className={className}>
      {label}
    </Pressable>
  ) : (
    <View style={style} className={className}>
      {label}
    </View>
  );
}
