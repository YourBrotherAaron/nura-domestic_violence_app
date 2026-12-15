import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { ColorRoles } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

/** Material icon coloured with a colour role (not a hex code). */
export function Icon({
  name,
  size = 24,
  role = 'onSurface',
}: {
  name: IconName;
  size?: number;
  role?: keyof ColorRoles;
}) {
  const { colors } = useNuraTheme();
  return <MaterialIcons name={name} size={size} color={colors[role]} accessibilityElementsHidden importantForAccessibility="no" />;
}

/** Icons per entry type, shared by Home, Case and the record buttons. */
export const ENTRY_ICONS = {
  voice: 'mic',
  photo: 'photo-camera',
  note: 'edit-note',
} as const satisfies Record<string, IconName>;
