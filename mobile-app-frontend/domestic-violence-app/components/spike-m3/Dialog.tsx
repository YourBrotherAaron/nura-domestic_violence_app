import type { ReactNode } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';

import { M3ThemeScope } from './theme';

/** A Modal renders outside the screen, so it needs its own theme scope again. */
export function M3Dialog({
  visible,
  dark,
  title,
  body,
  actions,
  onDismiss,
}: {
  visible: boolean;
  dark: boolean;
  title: string;
  body: string;
  actions: ReactNode;
  onDismiss: () => void;
}) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onDismiss}>
      <M3ThemeScope dark={dark} transparent>
        <Pressable onPress={onDismiss} className="flex-1 items-center justify-center bg-black/40 px-8">
          <Pressable accessibilityRole="alert" className="w-full rounded-[28px] bg-m3-surface-container-high p-6">
            <Text className="mb-4 font-manrope-semibold text-2xl text-m3-on-surface">{title}</Text>
            <Text className="mb-6 font-manrope text-sm text-m3-on-surface-variant">{body}</Text>
            <View className="flex-row justify-end gap-2">{actions}</View>
          </Pressable>
        </Pressable>
      </M3ThemeScope>
    </Modal>
  );
}
