import type { ReactNode } from 'react';
import { Text, type TextProps } from 'react-native';

type Props = { children: ReactNode; className?: string } & Omit<TextProps, 'children'>;

/** Big page title, e.g. "A private space, just for you". */
export function Title({ children, className = '', ...rest }: Props) {
  return (
    <Text accessibilityRole="header" className={`font-manrope-bold text-[24px] leading-8 text-nura-on-surface ${className}`} {...rest}>
      {children}
    </Text>
  );
}

/** Small heading above a group, e.g. "RECENT". */
export function SectionLabel({ children, className = '', ...rest }: Props) {
  return (
    <Text className={`font-manrope-semibold text-[14px] text-nura-on-surface-var ${className}`} {...rest}>
      {children}
    </Text>
  );
}

/** Normal text. `strong` for the first line of a card. */
export function Body({ children, strong, className = '', ...rest }: Props & { strong?: boolean }) {
  return (
    <Text
      className={`${strong ? 'font-manrope-semibold' : 'font-manrope'} text-[14px] leading-5 text-nura-on-surface ${className}`}
      {...rest}>
      {children}
    </Text>
  );
}

/** Secondary text, e.g. the second line of a row. */
export function Muted({ children, className = '', ...rest }: Props) {
  return (
    <Text className={`font-manrope text-[12px] leading-4 text-nura-on-surface-var ${className}`} {...rest}>
      {children}
    </Text>
  );
}

/** Centered small text under a button, e.g. "You can change this later in Settings." */
export function Hint({ children, className = '', ...rest }: Props) {
  return (
    <Text className={`text-center font-manrope text-[12px] text-nura-on-surface-var ${className}`} {...rest}>
      {children}
    </Text>
  );
}
