/**
 * Layout building blocks every screen is made of:
 *
 *   <Screen>
 *     <TopBar title="Home" onBack={...} />
 *     <Content> ...scrolls... </Content>
 *     <Dock> ...buttons pinned to the bottom... </Dock>
 *   </Screen>
 *
 * Screens inside the app use <TabScreen tab="Home"> instead (nura/components), which adds the
 * floating nav bar and tells Content / Dock how much room to leave under them for it.
 */
import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from './Icon';

export function Screen({ children, bottomSafeArea = true }: { children: ReactNode; bottomSafeArea?: boolean }) {
  return (
    <SafeAreaView edges={bottomSafeArea ? ['top', 'bottom'] : ['top']} className="flex-1 bg-nura-bg">
      {children}
    </SafeAreaView>
  );
}

/** Room (px) to leave at the bottom for something floating over the screen, like the glass nav. */
export const OverlayRoom = createContext(0);
export const useOverlayRoom = () => useContext(OverlayRoom);

/**
 * Back as an off-white pill with an outline, so it stands out from the screen behind it.
 * Used on the screens under a tab (entry details, the add-to-record flows, failures) and on
 * the practices. The outline meets WCAG's 3:1 for controls in every scheme.
 */
export function BackPill({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={6}
      style={{ boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.08)' }}
      className="h-9 flex-row items-center gap-1 self-start rounded-full border border-nura-outline bg-nura-surface pl-2 pr-3.5 active:bg-nura-container">
      <Icon name="arrow-back" size={20} />
      <Text className="font-manrope-medium text-[13px] text-nura-on-surface">Back</Text>
    </Pressable>
  );
}

/** `pill` shows Back as a BackPill instead of the plain arrow. Without a title the bar only holds Back. */
export function TopBar({ title, onBack, right, pill }: { title?: string; onBack?: () => void; right?: ReactNode; pill?: boolean }) {
  return (
    <View className="min-h-[64px] w-full flex-row items-center gap-2.5 px-4">
      {onBack && pill && <BackPill onPress={onBack} />}
      {onBack && !pill && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          className="-ml-2 h-10 w-10 items-center justify-center rounded-full active:bg-nura-container-high">
          <Icon name="keyboard-backspace" />
        </Pressable>
      )}
      <Text accessibilityRole="header" className="flex-1 font-manrope text-[22px] text-nura-on-surface">
        {title ?? ''}
      </Text>
      {right}
    </View>
  );
}

/**
 * The scrolling middle of a screen. `center` for single-message screens like "Saved".
 * It scrolls behind the floating nav, with room at the end so the last row clears it.
 * `aboveDock`: a Dock sits underneath and leaves that room instead.
 */
export function Content({
  children,
  center,
  scroll = true,
  aboveDock,
}: {
  children: ReactNode;
  center?: boolean;
  scroll?: boolean;
  aboveDock?: boolean;
}) {
  const overlay = useOverlayRoom();
  const room = aboveDock ? 0 : overlay;
  const className = `gap-3 px-4 pt-2 ${center ? 'items-center' : ''}`;
  const pad = { paddingBottom: 8 + room };
  return scroll ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={`${className} flex-grow`}
      contentContainerStyle={pad}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={pad} className={`flex-1 ${className}`}>
      {children}
    </View>
  );
}

/** Buttons pinned under the content (above the nav, when there is one). */
export function Dock({ children }: { children: ReactNode }) {
  const room = useOverlayRoom();
  return (
    <View style={{ paddingBottom: 12 + room }} className="w-full gap-3 px-4 pt-2">
      {children}
    </View>
  );
}

/** Pushes what follows to the bottom (or centers, when used twice). */
export function Spacer() {
  return <View className="flex-1" />;
}
