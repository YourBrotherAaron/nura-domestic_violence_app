import { Children, createContext, Fragment, isValidElement, useContext, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { plainCardVars, strongCardVars, useNuraTheme } from '@/nura/theme/ThemeProvider';
import { Icon, type IconName } from './Icon';

/** True inside a ListGroup: rows then lose their own card. */
const InGroup = createContext(false);
export const useInGroup = () => useContext(InGroup);

/**
 * One card with its rows inside, like an inset grouped list (iOS Settings, the Material 3 list
 * in a card). Used for Home's Recent, each incident on Saved, each kind of help on Resources,
 * each section on Settings and the cover app's habits. A thin divider between rows starts at the text, not the icon.
 */
export function ListGroup({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View className="w-full overflow-hidden rounded-xl border-[1.5px] border-nura-outline-var bg-nura-surface">
      <InGroup.Provider value>
        {items.map((child, i) => (
          <Fragment key={isValidElement(child) && child.key != null ? child.key : i}>
            {i > 0 && <View className="ml-[50px] mr-3.5 h-px bg-nura-outline-var" />}
            {child}
          </Fragment>
        ))}
      </InGroup.Provider>
    </View>
  );
}

type Leading = { icon: IconName } | 'radio' | 'square' | undefined;

/**
 * One row in a list: settings, entries, choices.
 *  selected  highlighted with the primary role (used for radio choices); for a checkbox row: checked
 *  filled    container background instead of a border
 */
export function ListRow({
  title,
  sub,
  leading,
  trailing,
  selected,
  filled,
  onPress,
  accessibilityRole,
}: {
  title: string;
  sub?: string;
  leading?: Leading;
  trailing?: ReactNode;
  selected?: boolean;
  filled?: boolean;
  onPress?: () => void;
  accessibilityRole?: 'button' | 'radio' | 'checkbox';
}) {
  const inGroup = useInGroup();
  const { colors, ui } = useNuraTheme();
  // a selected row has the strong card's colours; always set, so choosing a row only changes the values
  const strong = selected && !inGroup && !filled;
  const textVars = strong ? strongCardVars(ui) : plainCardVars(colors);
  const box = inGroup
    ? `rounded-none border-0 bg-transparent ${onPress ? 'active:bg-nura-container' : ''}`
    : filled
    ? 'bg-nura-container border-transparent active:bg-nura-container-high'
    : selected
      ? 'bg-nura-highlight border-nura-primary'
      : `bg-nura-surface border-nura-outline-var ${onPress ? 'active:bg-nura-container' : ''}`;

  const content = (
    <>
      {leading && typeof leading === 'object' && <Icon name={leading.icon} role="primary" />}
      {leading === 'radio' && (
        <View
          className={`h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-nura-primary' : 'border-nura-on-surface-var'}`}>
          {selected && <View className="h-2.5 w-2.5 rounded-full bg-nura-primary" />}
        </View>
      )}
      {leading === 'square' && <View className="h-5 w-5 rounded-md border-2 border-nura-on-surface-var" />}
      <View className="flex-1 gap-0.5">
        <Text style={strong ? { fontFamily: ui.strongFont } : undefined} className="font-manrope-semibold text-[14px] text-nura-on-surface">
          {title}
        </Text>
        {sub ? <Text className="font-manrope text-[12px] text-nura-on-surface-var">{sub}</Text> : null}
      </View>
      {trailing}
    </>
  );

  const className = `min-h-[58px] w-full flex-row items-center gap-3 rounded-xl border px-3.5 py-2 ${box}`;

  return onPress ? (
    <Pressable
      onPress={onPress}
      accessibilityRole={accessibilityRole ?? 'button'}
      accessibilityState={accessibilityRole === 'radio' ? { selected } : accessibilityRole === 'checkbox' ? { checked: selected } : undefined}
      style={textVars}
      className={className}>
      {content}
    </Pressable>
  ) : (
    <View style={textVars} className={className}>
      {content}
    </View>
  );
}

/** The "›" at the end of a row that opens something. */
export function Chevron() {
  return <Icon name="chevron-right" role="onSurfaceVar" />;
}
