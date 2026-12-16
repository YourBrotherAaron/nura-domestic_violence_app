import { Pressable, Text } from 'react-native';

import type { ColorRoles } from '@/nura/theme/schemes';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';
export type ButtonSize = 'normal' | 'large' | 'small';

const container: Record<ButtonVariant, string> = {
  primary: 'bg-nura-action border-nura-action active:bg-nura-action-hover',
  // outlined in the action colour (60-30-10: blue outline and label, never filled, so it never outshouts the main button)
  secondary: 'border-nura-action-ink active:bg-nura-container',
  danger: 'bg-nura-error border-nura-error active:opacity-90',
  link: 'border-transparent active:opacity-70',
};

const label: Record<ButtonVariant, string> = {
  primary: 'text-nura-on-action',
  secondary: 'text-nura-action-ink',
  danger: 'text-nura-on-error',
  link: 'text-nura-action-ink underline',
};

const iconRole: Record<ButtonVariant, keyof ColorRoles> = {
  primary: 'onAction',
  secondary: 'actionInk',
  danger: 'onError',
  link: 'actionInk',
};

const height: Record<ButtonSize, string> = {
  normal: 'min-h-[52px] px-5',
  large: 'min-h-[54px] px-5',
  small: 'h-8 px-3.5',
};

/**
 * Pill button.
 *  primary    main action of a screen (colour role: action)
 *  secondary  second choice, outlined in the action colour (action-ink)
 *  danger     only for emergencies like Call 112 (error)
 *  link       an underlined text action, e.g. "Forgot password?" (centred, 44 px tap area)
 */
export function Button({
  children,
  onPress,
  variant = 'primary',
  size = 'normal',
  icon,
  fullWidth = size !== 'small' && variant !== 'link',
  disabled,
  accessibilityLabel,
}: {
  children: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  fullWidth?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-full border ${icon ? 'justify-start' : 'justify-center'} ${variant === 'link' ? 'min-h-[44px] px-3' : height[size]} ${container[variant]} ${fullWidth ? 'w-full' : variant === 'link' ? 'self-center' : 'self-start'} ${disabled ? 'opacity-40' : ''}`}>
      {icon && <Icon name={icon} size={22} role={iconRole[variant]} />}
      <Text
        className={`${variant === 'link' ? 'font-manrope-medium text-[14px]' : `font-manrope-semibold ${size === 'small' ? 'text-[13px]' : 'text-[15px]'}`} ${label[variant]}`}>
        {children}
      </Text>
    </Pressable>
  );
}
