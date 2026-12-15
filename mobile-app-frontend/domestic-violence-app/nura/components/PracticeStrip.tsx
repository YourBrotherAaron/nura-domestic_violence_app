import { Text, View } from 'react-native';

import { BackPill } from './ui';

/**
 * The strip above the cover app on the practice screens: Back, and which round this is.
 * Above the cover app, so it never sits on the cover app's own title.
 */
export function PracticeStrip({ round, onBack }: { round: 1 | 2 | null; onBack: () => void }) {
  return (
    <View className="w-full flex-row items-center justify-between px-3 pt-1">
      <BackPill onPress={onBack} />
      {round && (
        <Text className="font-manrope-medium text-[11px] uppercase tracking-wider text-nura-on-surface-var">
          Practice · {round} of 2
        </Text>
      )}
    </View>
  );
}
