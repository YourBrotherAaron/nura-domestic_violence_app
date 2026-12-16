import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { Entry } from '@/nura/state/mock-data';
import { Expandable, Icon, OPEN_CARD_SHADOW, type IconName } from './ui';

/**
 * "How this entry is protected" as a card that opens in place, like the cards on Resources:
 * the chevron turns and the three facts slide out inside the same card, each with an icon and a
 * thin divider that starts at the text. Open, it is an elevated card.
 */
export function ProtectionCard({ entry }: { entry: Entry }) {
  const [open, setOpen] = useState(false);
  const facts: [string, string, IconName][] = [
    ['Recorded', `${entry.day}, ${entry.time}:07`, 'schedule'],
    ['Time confirmed by', 'a trusted timestamp', 'verified'],
    ['Stored', 'Encrypted, not changed since saving', 'lock'],
  ];

  return (
    <View
      style={open ? OPEN_CARD_SHADOW : undefined}
      className={`w-full rounded-xl border bg-nura-surface ${open ? 'border-transparent' : 'border-nura-outline-var'}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        className="min-h-[58px] flex-row items-center gap-3 px-3.5 py-2">
        <Icon name="shield" role="primary" />
        <View className="flex-1 gap-0.5">
          <Text className="font-manrope-semibold text-[14px] text-nura-on-surface">How this entry is protected</Text>
          <Text className="font-manrope text-[12px] text-nura-on-surface-var">Time, encryption, not changed since saving</Text>
        </View>
        <Icon name={open ? 'expand-less' : 'expand-more'} role="onSurfaceVar" />
      </Pressable>
      <Expandable open={open}>
        <View className="gap-3 px-3.5 pb-4 pt-1">
          {facts.map(([label, value, icon]) => (
            <View key={label} className="gap-3">
              <View className="ml-9 h-px bg-nura-outline-var" />
              <View className="flex-row items-center gap-3">
                <View className="h-6 w-6 items-center justify-center">
                  <Icon name={icon} size={20} role="primary" />
                </View>
                <View className="gap-0.5">
                  <Text className="font-manrope-semibold text-[13px] text-nura-on-surface">{label}</Text>
                  <Text className="font-manrope text-[12px] text-nura-on-surface-var">{value}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      </Expandable>
    </View>
  );
}
