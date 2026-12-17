import { View } from 'react-native';

import { Body, Icon, Muted, type IconName } from './ui';

/**
 * A neutral notice, e.g. after a failed sign-in: not green (that means "safe, saved") and not red
 * (that is only for Call 112). Read out by screen readers when it appears.
 */
export function Notice({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      className="w-full flex-row items-start gap-3 rounded-xl border border-nura-outline-var bg-nura-surface p-3">
      <Icon name={icon} size={22} />
      <View className="flex-1 gap-1">
        <Body strong>{title}</Body>
        <Muted>{text}</Muted>
      </View>
    </View>
  );
}

/** Shown when the app gets no answer at all. Says nothing about the account either. */
export const OFFLINE_NOTICE = {
  icon: 'cloud-off' as IconName,
  title: "We can't reach Nura right now.",
  text: 'Check your internet connection and try again.',
};
