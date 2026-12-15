import { Pressable, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { startFresh, TAB_ROUTES, type Tab } from '@/nura/navigation';
import { withAlpha } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Icon, type IconName } from './ui';

const TABS: { tab: Tab; icon: IconName }[] = [
  { tab: 'Home', icon: 'home' },
  { tab: 'Record', icon: 'list-alt' },
  { tab: 'Resources', icon: 'volunteer-activism' },
  { tab: 'Settings', icon: 'settings' },
];

/** Height of the nav (the Hide circle is the tallest part). */
const NAV_HEIGHT = 64;
/** Air between the content's end and the nav. */
const AIR = 18;

/** How far the nav sits from the bottom edge, and how much room the content needs under it. */
export function useNavLayout() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 12);
  return { bottom, room: bottom + NAV_HEIGHT + AIR };
}

/**
 * Floating glass nav, after the new iOS tab bar: it floats above the content in a see-through,
 * tinted glass (the light brand green at 40%, or clear in nav tint A). The active tab sits in a
 * wide capsule ("lens") in the brand's container colour.
 * Hide is an action (it leaves Nura), not a page, so it is set apart in its own glass circle.
 * It clears the history and shows the cover app, so Back can't reveal Nura.
 */
export function BottomNav({ active, onTabPress }: { active: Tab; onTabPress?: (tab: Tab) => void }) {
  const { colors, ui, navTint } = useNuraTheme();
  const { bottom } = useNavLayout();

  const glass: ViewStyle = {
    backgroundColor: navTint === 'tinted' ? ui.glassTinted : ui.glassPlain,
    borderWidth: 1,
    borderColor: ui.glassEdge,
    boxShadow: ui.glassShadow,
  };

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 10, right: 10, bottom }}
      className="flex-row items-stretch gap-2">
      <View accessibilityRole="tablist" style={glass} className="flex-1 flex-row rounded-full p-1">
        {TABS.map(({ tab, icon }) => {
          const on = tab === active;
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab}
              onPress={() => (onTabPress ? onTabPress(tab) : startFresh(TAB_ROUTES[tab]))}
              style={{
                flexGrow: on ? 1.3 : 1,
                flexBasis: 0,
                ...(on && {
                  backgroundColor: colors.primaryContainer,
                  borderWidth: 1,
                  borderColor: withAlpha(colors.primary, 0.35),
                }),
              }}
              className="min-h-[50px] items-center justify-center rounded-full pb-[5px] pt-1">
              <Icon name={icon} role={on ? 'onPrimaryContainer' : 'onSurface'} />
              <Text
                numberOfLines={1}
                className={`font-manrope-medium text-[12px] ${on ? 'text-nura-on-primary-container' : 'text-nura-on-surface'}`}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
