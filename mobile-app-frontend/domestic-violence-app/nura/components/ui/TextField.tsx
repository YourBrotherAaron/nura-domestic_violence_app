import { useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

/**
 * Outlined Material 3 text field with the label sitting on the border.
 * Focus colour: action-ink. Set `multiline` for the note editor.
 */
export function TextField({
  label,
  multiline,
  className = '',
  ...input
}: { label?: string; className?: string } & TextInputProps) {
  const { colors } = useNuraTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View className={`w-full ${multiline ? 'flex-1' : ''} ${className}`}>
      <View
        className={`rounded-md px-3.5 ${multiline ? 'min-h-[160px] flex-1 py-3' : 'h-14 justify-center'} ${
          focused ? 'border-2 border-nura-action-ink' : 'border border-nura-outline'
        }`}>
        <TextInput
          {...input}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          placeholderTextColor={colors.onSurfaceVar}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          accessibilityLabel={input.accessibilityLabel ?? label}
          className={`font-manrope text-[15px] text-nura-on-surface ${multiline ? 'flex-1' : ''}`}
        />
      </View>
      {label ? (
        <Text
          className={`absolute -top-2 left-3 bg-nura-bg px-1 font-manrope-medium text-[12px] ${
            focused ? 'text-nura-action-ink' : 'text-nura-on-surface-var'
          }`}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
