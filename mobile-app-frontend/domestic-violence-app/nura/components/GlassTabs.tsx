import { Pressable, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { withAlpha } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Icon, type IconName } from './ui';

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

/** The see-through glass of the floating nav. */
export function useGlass(): ViewStyle {
  const { ui, navTint } = useNuraTheme();
  return {
    backgroundColor: navTint === 'tinted' ? ui.glassTinted : ui.glassPlain,
    borderWidth: 1,
    borderColor: ui.glassEdge,
    boxShadow: ui.glassShadow,
  };
}

/**
 * The glass pill with tabs, shared by Nura's nav and the cover app's. The active tab sits in a
 * wide capsule ("lens") in the brand's container colour.
 */
export function GlassTabs<T extends string>({
  tabs,
  active,
  onPress,
}: {
  tabs: { tab: T; icon: IconName }[];
  active: T;
  onPress: (tab: T) => void;
}) {
  const { colors } = useNuraTheme();
  const glass = useGlass();
  return (
    <View accessibilityRole="tablist" style={glass} className="flex-1 flex-row rounded-full p-1">
      {tabs.map(({ tab, icon }) => {
        const on = tab === active;
        return (
          <Pressable
            key={tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tab}
            onPress={() => onPress(tab)}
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
  );
}
