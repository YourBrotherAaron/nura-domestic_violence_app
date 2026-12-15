import type { ReactNode } from 'react';
import { View } from 'react-native';

import { strongCardVars, useNuraTheme } from '@/nura/theme/ThemeProvider';

/**
 * Container for a block of content.
 *  default   surface with a subtle border
 *  strong    tinted with the highlight role, for the one card that matters most on a screen
 *  elevated  the summary card at the top of Home and Record: no border, lifted by a shadow,
 *            in a light green tint (the lighter grey in the dark scheme)
 */
export function Card({
  children,
  strong,
  elevated,
  row,
  className = '',
}: {
  children: ReactNode;
  strong?: boolean;
  elevated?: boolean;
  /** lay the children out side by side (e.g. icon + text) */
  row?: boolean;
  className?: string;
}) {
  const { ui } = useNuraTheme();
  const look = elevated
    ? 'rounded-2xl'
    : strong
      ? 'rounded-2xl bg-nura-highlight'
      : 'rounded-xl border border-nura-outline-var bg-nura-surface';
  return (
    <View
      style={[
        strong || elevated ? strongCardVars(ui) : undefined,
        elevated ? { backgroundColor: ui.summary, boxShadow: '0px 1px 2px rgba(38, 52, 58, 0.30), 0px 1px 3px 1px rgba(38, 52, 58, 0.15)' } : undefined,
      ]}
      className={`w-full gap-1.5 p-3.5 ${row ? 'flex-row items-center gap-3' : ''} ${look} ${className}`}>
      {children}
    </View>
  );
}
