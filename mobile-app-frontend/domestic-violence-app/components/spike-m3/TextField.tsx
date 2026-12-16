import { useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useM3Colors } from './theme';

/**
 * Outlined M3 text field. Simplified on purpose: the label jumps to the border
 * instead of animating, which is what a few hours of work gets you.
 */
export function M3TextField({
  label,
  error,
  helper,
  value,
  multiline,
  ...rest
}: TextInputProps & { label: string; error?: string; helper?: string }) {
  const c = useM3Colors();
  const [focused, setFocused] = useState(false);
  const floated = focused || !!value;
  const border = error ? 'border-m3-error' : focused ? 'border-m3-primary border-2' : 'border-m3-outline';

  return (
    <View>
      <View className={`rounded border ${border} ${multiline ? 'min-h-[120px]' : 'h-14'} justify-center px-4`}>
        <Text
          className={`absolute bg-m3-surface px-1 font-manrope ${
            floated ? '-top-2.5 left-3 text-xs' : 'left-3 top-4 text-base'
          } ${error ? 'text-m3-error' : focused ? 'text-m3-primary' : 'text-m3-on-surface-variant'}`}>
          {label}
        </Text>
        <TextInput
          {...rest}
          value={value}
          multiline={multiline}
          accessibilityLabel={label}
          onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
          cursorColor={c.primary}
          selectionColor={c.primary}
          className={`font-manrope text-base text-m3-on-surface ${multiline ? 'pt-4' : ''}`}
          style={multiline ? { textAlignVertical: 'top', minHeight: 100 } : undefined}
        />
      </View>
      {(error || helper) && (
        <Text className={`mt-1 px-4 font-manrope text-xs ${error ? 'text-m3-error' : 'text-m3-on-surface-variant'}`}>
          {error ?? helper}
        </Text>
      )}
    </View>
  );
}
