import { Pressable, Text, View } from 'react-native';

import { withAlpha } from '@/nura/theme/schemes';
import { useNuraTheme } from '@/nura/theme/ThemeProvider';
import { GlassTabs, useNavLayout } from '../GlassTabs';
import { Icon, type IconName } from '../ui';

export type CoverTab = 'Home' | 'Insights' | 'Journal' | 'Settings';
const TABS: { tab: CoverTab; icon: IconName }[] = [
  { tab: 'Home', icon: 'home' },
  { tab: 'Insights', icon: 'bar-chart' },
  { tab: 'Journal', icon: 'book' },
  { tab: 'Settings', icon: 'settings' },
];

/**
 * The cover app's own tabs, with no Hide: this is the cover app. Home and Settings are built.
 * `onTab` only gets the tabs that are not open already.
 */
export function CoverTabs({ active, onTab }: { active: CoverTab; onTab: (tab: CoverTab) => void }) {
  const { coverDesign } = useNuraTheme();
  const { bottom } = useNavLayout();
  const press = (tab: CoverTab) => tab !== active && onTab(tab);

  // A floats over the content, like Nura's nav
  if (coverDesign === 'nura') {
    return (
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 10, right: 10, bottom }} className="flex-row">
        <GlassTabs tabs={TABS} active={active} onPress={press} />
      </View>
    );
  }
  return <FigmaTabs active={active} onPress={press} />;
}

/** B: a solid pill under the content. */
function FigmaTabs({ active, onPress }: { active: CoverTab; onPress: (tab: CoverTab) => void }) {
  const { colors, ui } = useNuraTheme();
  const { bottom } = useNavLayout();
  return (
    <View style={{ paddingBottom: bottom }} className="px-4">
      <View
        accessibilityRole="tablist"
        style={{ boxShadow: ui.glassShadow }}
        className="flex-row rounded-full border border-nura-outline-var bg-nura-surface p-1">
        {TABS.map(({ tab, icon }) => {
          const on = tab === active;
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => onPress(tab)}
              style={on ? { backgroundColor: colors.primaryContainer, borderWidth: 1, borderColor: withAlpha(colors.primary, 0.35) } : undefined}
              className="min-h-[50px] flex-1 items-center justify-center rounded-full pb-[5px] pt-1">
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
    </View>
  );
}
