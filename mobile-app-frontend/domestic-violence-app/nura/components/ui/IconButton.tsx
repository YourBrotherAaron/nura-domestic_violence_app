import { Pressable } from 'react-native';

import { Icon, type IconName } from './Icon';

/** Round Material 3 icon button for a main action without a label, like "New habit" in the cover app. */
export function IconButton({ icon, onPress, accessibilityLabel }: { icon: IconName; onPress: () => void; accessibilityLabel: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full bg-nura-action active:bg-nura-action-hover">
      <Icon name={icon} role="onAction" />
    </Pressable>
  );
}
