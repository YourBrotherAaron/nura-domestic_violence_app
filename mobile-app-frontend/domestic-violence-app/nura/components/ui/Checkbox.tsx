import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useNuraTheme } from '@/nura/theme/ThemeProvider';

import { Icon } from './Icon';

/** Visual checkbox; put it inside a pressable row that handles the tap. */
export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <View
      className={`h-5 w-5 items-center justify-center rounded-sm border-2 ${
        checked ? 'border-nura-primary bg-nura-primary' : 'border-nura-on-surface-var'
      }`}>
      {checked && <Icon name="check" size={16} role="onPrimary" />}
    </View>
  );
}

/** Big round check mark for "Saved" and "You're ready" moments. */
export function SuccessCheck({ size = 84 }: { size?: number }) {
  return (
    <View
      style={{ width: size, height: size }}
      className="items-center justify-center rounded-full border-[2.5px] border-nura-primary"
      accessibilityElementsHidden
      importantForAccessibility="no">
      <Icon name="check" size={size * 0.5} role="primary" />
    </View>
  );
}

/**
 * Saved online: a cloud with a check (cloud-done). Used where Nura tells people their entries
 * are safe, so they know the record is not only on this phone. `empty` draws the cloud without
 * the check, for when nothing is saved yet. `color` replaces the brand colour (on the summary card).
 */
export function CloudDone({ size = 84, empty, color }: { size?: number; empty?: boolean; color?: string }) {
  const { colors } = useNuraTheme();
  // Outlined, like the Material Symbols icon in the prototype (MaterialIcons only has a filled one).
  return (
    <MaterialCommunityIcons
      name={empty ? 'cloud-outline' : 'cloud-check-outline'}
      size={size}
      color={color ?? colors.primary}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
