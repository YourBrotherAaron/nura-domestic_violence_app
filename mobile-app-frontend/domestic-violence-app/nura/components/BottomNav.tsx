import { Pressable, Text, View } from 'react-native';

import { startFresh, TAB_ROUTES, type Tab } from '@/nura/navigation';
import { GlassTabs, useGlass, useNavLayout } from './GlassTabs';
import { Icon, type IconName } from './ui';

const TABS: { tab: Tab; icon: IconName }[] = [
  { tab: 'Home', icon: 'home' },
  { tab: 'Saved', icon: 'list-alt' },
  { tab: 'Resources', icon: 'volunteer-activism' },
  { tab: 'Settings', icon: 'settings' },
];

/**
 * Floating glass nav, after the new iOS tab bar: it floats above the content in a see-through,
 * clear glass (or the light brand green at 40% in nav tint B). The active tab sits in a
 * wide capsule ("lens") in the brand's container colour.
 * Hide is an action (it leaves Nura), not a page, so it is set apart in its own glass circle.
 * It clears the history and shows the cover app, so Back can't reveal Nura.
 */
export function BottomNav({ active, onTabPress }: { active: Tab; onTabPress?: (tab: Tab) => void }) {
  const { bottom } = useNavLayout();
  const glass = useGlass();

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 10, right: 10, bottom }}
      className="flex-row items-stretch gap-2">
      <GlassTabs tabs={TABS} active={active} onPress={(tab) => (onTabPress ? onTabPress(tab) : startFresh(TAB_ROUTES[tab]))} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Hide (quick exit)"
        onPress={() => startFresh('cover')}
        style={glass}
        className="min-h-[60px] w-16 items-center justify-center rounded-full pb-[5px] pt-1 active:opacity-90">
        <Icon name="exit-to-app" />
        <Text className="font-manrope-medium text-[12px] text-nura-on-surface">Hide</Text>
      </Pressable>
    </View>
  );
}
