import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

export function M3Card({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <View className="rounded-xl border border-m3-outline-variant bg-m3-surface p-4">
      <Text className="font-manrope-semibold text-base text-m3-on-surface">{title}</Text>
      {subtitle && <Text className="font-manrope text-sm text-m3-on-surface-variant">{subtitle}</Text>}
      {actions && <View className="mt-2 flex-row justify-end">{actions}</View>}
    </View>
  );
}
