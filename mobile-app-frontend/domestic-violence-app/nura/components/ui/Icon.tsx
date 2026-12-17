import { MaterialIcons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import type { ColorRoles } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

/** Material icon coloured with a colour role. `color` is only for colours without a role (cover design B). */
export function Icon({
  name,
  size = 24,
  role = 'onSurface',
  color,
}: {
  name: IconName;
  size?: number;
  role?: keyof ColorRoles;
  color?: string;
}) {
  const { colors } = useNuraTheme();
  return <MaterialIcons name={name} size={size} color={color ?? colors[role]} accessibilityElementsHidden importantForAccessibility="no" />;
}

/** Icons per entry type, shared by Home, Case and the record buttons. */
export const ENTRY_ICONS = {
  voice: 'mic',
  photo: 'photo-camera',
  note: 'edit-note',
} as const satisfies Record<string, IconName>;
